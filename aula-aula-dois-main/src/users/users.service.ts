import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';
import { normalizarCep } from '../common/endereco.dto';
import type { Papel } from '../generated/prisma/enums';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { LoginDto } from './dto/login.dto';
import { User } from './entities/user.entity';

export interface PublicUser {
  id: number;
  nome: string;
  sobrenome: string;
  email: string;
  papel: Papel;
  cep: string | null;
  logradouro: string | null;
  numero: string | null;
  complemento: string | null;
  bairro: string | null;
  cidade: string | null;
  uf: string | null;
}

export interface AuthenticatedUserResponse extends PublicUser {
  accessToken: string;
}

function ehEmailAdmin(email: string): boolean {
  const lista = (process.env.ADMIN_EMAIL ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return lista.includes(email.toLowerCase());
}

// Dados que o front-end pode ver: nunca inclui a senha
export function usuarioPublico(user: User): PublicUser {
  return {
    id: user.id,
    nome: user.nome,
    sobrenome: user.sobrenome,
    email: user.email,
    papel: user.papel,
    cep: user.cep,
    logradouro: user.logradouro,
    numero: user.numero,
    complemento: user.complemento,
    bairro: user.bairro,
    cidade: user.cidade,
    uf: user.uf,
  };
}

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async create(
    createUserDto: CreateUserDto,
  ): Promise<AuthenticatedUserResponse> {
    const existente = await this.prisma.user.findUnique({
      where: { email: createUserDto.email },
    });

    if (existente) {
      throw new ConflictException(
        `O email ${createUserDto.email} já está em uso`,
      );
    }

    // ADM nunca é escolhido no cadastro: vem do ADMIN_EMAIL ou de outro ADM
    const { tipoConta, ...dados } = createUserDto;
    const papel: Papel = ehEmailAdmin(dados.email)
      ? 'ADMIN'
      : (tipoConta ?? 'CLIENTE');

    const user = await this.prisma.user.create({
      data: {
        ...dados,
        senha: await hash(dados.senha, 12),
        cep: normalizarCep(dados.cep),
        uf: dados.uf?.toUpperCase(),
        papel,
      },
    });

    return this.autenticar(user);
  }

  async login(loginDto: LoginDto): Promise<AuthenticatedUserResponse> {
    let user = await this.prisma.user.findUnique({
      where: { email: loginDto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Email ou senha inválidos');
    }

    const senhaHasheada = /^\$2[aby]\$\d{2}\$/.test(user.senha);
    const senhaValida = senhaHasheada
      ? await compare(loginDto.senha, user.senha)
      : user.senha === loginDto.senha;

    if (!senhaValida) {
      throw new UnauthorizedException('Email ou senha inválidos');
    }

    if (!senhaHasheada) {
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: { senha: await hash(loginDto.senha, 12) },
      });
    }

    if (user.papel !== 'ADMIN' && ehEmailAdmin(user.email)) {
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: { papel: 'ADMIN' },
      });
    }

    return this.autenticar(user);
  }

  async findOne(id: number): Promise<PublicUser> {
    return usuarioPublico(await this.buscar(id));
  }

  async update(id: number, updateUserDto: UpdateUserDto): Promise<PublicUser> {
    await this.buscar(id);

    if (updateUserDto.email) {
      const existente = await this.prisma.user.findUnique({
        where: { email: updateUserDto.email },
      });

      if (existente && existente.id !== id) {
        throw new ConflictException(
          `O email ${updateUserDto.email} já está em uso`,
        );
      }
    }

    const data = {
      ...updateUserDto,
      cep: normalizarCep(updateUserDto.cep),
      uf: updateUserDto.uf?.toUpperCase(),
    };
    if (data.senha) {
      data.senha = await hash(data.senha, 12);
    }

    const user = await this.prisma.user.update({ where: { id }, data });
    return usuarioPublico(user);
  }

  async remove(id: number): Promise<PublicUser> {
    await this.buscar(id);

    const user = await this.prisma.user.delete({ where: { id } });
    return usuarioPublico(user);
  }

  private async buscar(id: number): Promise<User> {
    const user = await this.prisma.user.findUnique({ where: { id } });

    if (!user) {
      throw new NotFoundException(`Nenhum usuário encontrado com o id ${id}`);
    }

    return user;
  }

  private async autenticar(user: User): Promise<AuthenticatedUserResponse> {
    return {
      ...usuarioPublico(user),
      accessToken: await this.jwtService.signAsync({
        sub: user.id,
        email: user.email,
      }),
    };
  }
}
