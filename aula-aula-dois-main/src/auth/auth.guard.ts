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
import { JwtService } from '@nestjs/jwt';
import type { Papel } from '../generated/prisma/enums';
import { PrismaService } from '../prisma/prisma.service';

export interface UsuarioToken {
  id: number;
  papel: Papel;
}

const CHAVE_PAPEIS = 'papeis';

// Restringe a rota aos perfis informados; sem o decorator, basta estar logado
export const Papeis = (...papeis: Papel[]) => SetMetadata(CHAVE_PAPEIS, papeis);

export const UsuarioAtual = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): UsuarioToken =>
    ctx.switchToHttp().getRequest<{ usuario: UsuarioToken }>().usuario,
);

// Valida o mesmo JWT do JwtAuthGuard e, além disso, confere o perfil do usuário
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest<{
      headers: { authorization?: string };
      usuario?: UsuarioToken;
    }>();
    const [esquema, token] = req.headers.authorization?.split(' ') ?? [];

    if (esquema !== 'Bearer' || !token) {
      throw new UnauthorizedException('Token de acesso não informado');
    }

    let id: number;
    try {
      const payload = await this.jwtService.verifyAsync<{ sub: number }>(token);
      id = payload.sub;
    } catch {
      throw new UnauthorizedException('Token de acesso inválido ou expirado');
    }

    // O perfil é lido do banco a cada requisição, assim uma troca feita pelo ADM vale na hora
    const usuario = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, papel: true },
    });
    if (!usuario) {
      throw new UnauthorizedException('Token de acesso inválido');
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
