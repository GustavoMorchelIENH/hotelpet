import {
  CanActivate,
  createParamDecorator,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Papel } from '../generated/prisma/enums';
import { PrismaService } from '../prisma/prisma.service';
import { lerToken, UsuarioToken } from './token';

const CHAVE_PAPEIS = 'papeis';

// Restringe a rota aos perfis informados; sem o decorator, basta estar logado
export const Papeis = (...papeis: Papel[]) => SetMetadata(CHAVE_PAPEIS, papeis);

export const UsuarioAtual = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): UsuarioToken =>
    ctx.switchToHttp().getRequest().usuario,
);

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest();
    const cabecalho: string = req.headers.authorization ?? '';
    const token = cabecalho.startsWith('Bearer ') ? cabecalho.slice(7) : '';
    const dados = token ? lerToken(token) : null;

    if (!dados) {
      throw new UnauthorizedException('Sessão expirada. Entre novamente.');
    }

    // O perfil é lido do banco a cada requisição, assim uma troca feita pelo ADM vale na hora
    const usuario = await this.prisma.user.findUnique({
      where: { id: dados.id },
      select: { id: true, papel: true },
    });
    if (!usuario) {
      throw new UnauthorizedException('Sessão expirada. Entre novamente.');
    }

    const papeis = this.reflector.getAllAndOverride<Papel[] | undefined>(
      CHAVE_PAPEIS,
      [ctx.getHandler(), ctx.getClass()],
    );
    if (papeis?.length && !papeis.includes(usuario.papel)) {
      throw new ForbiddenException('Você não tem permissão para esta área');
    }

    req.usuario = usuario;
    return true;
  }
}
