import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { gerarToken } from '../auth/token';
import { normalizarCep } from '../common/endereco.dto';
import type { Papel } from '../generated/prisma/enums';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { LoginDto } from './dto/login.dto';
import { User } from './entities/user.entity';

function ehEmailAdmin(email: string): boolean {
  const lista = (process.env.ADMIN_EMAIL ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return lista.includes(email.toLowerCase());
}

// Dados que o front-end guarda da sessão: nunca inclui a senha
export function usuarioPublico(user: User) {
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

function sessao(user: User) {
  return {
    ...usuarioPublico(user),
    token: gerarToken({ id: user.id, papel: user.papel }),
  };
}

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto) {
    const existente = await this.prisma.user.findUnique({
      where: { email: createUserDto.email },
    });

    if (existente) {
      throw new ConflictException(
        `O email ${createUserDto.email} já está em uso`,
      );
    }

    const { tipoConta, ...dados } = createUserDto;
    const papel: Papel = ehEmailAdmin(dados.email)
      ? 'ADMIN'
      : (tipoConta ?? 'CLIENTE');

    const user = await this.prisma.user.create({
      data: {
        ...dados,
        cep: normalizarCep(dados.cep),
        uf: dados.uf?.toUpperCase(),
        papel,
      },
    });

    return sessao(user);
  }

  async login(loginDto: LoginDto) {
    let user = await this.prisma.user.findUnique({
      where: { email: loginDto.email },
    });

    if (!user || user.senha !== loginDto.senha) {
      throw new UnauthorizedException('Email ou senha inválidos');
    }

    if (user.papel !== 'ADMIN' && ehEmailAdmin(user.email)) {
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: { papel: 'ADMIN' },
      });
    }

    return sessao(user);
  }

  findAll(): Promise<User[]> {
    return this.prisma.user.findMany({ orderBy: { id: 'asc' } });
  }

  async findOne(id: number): Promise<User> {
    const user = await this.prisma.user.findUnique({ where: { id } });

    if (!user) {
      throw new NotFoundException(`Nenhum usuário encontrado com o id ${id}`);
    }

    return user;
  }

  async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    await this.findOne(id);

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

    return this.prisma.user.update({
      where: { id },
      data: {
        ...updateUserDto,
        cep: normalizarCep(updateUserDto.cep),
        uf: updateUserDto.uf?.toUpperCase(),
      },
    });
  }

  async remove(id: number): Promise<User> {
    await this.findOne(id);

    return this.prisma.user.delete({ where: { id } });
  }
}
