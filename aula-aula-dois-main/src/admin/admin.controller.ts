import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { IsIn } from 'class-validator';
import { AuthGuard, Papeis, UsuarioAtual } from '../auth/auth.guard';
import type { UsuarioToken } from '../auth/auth.guard';
import type { Papel } from '../generated/prisma/enums';
import { PrismaService } from '../prisma/prisma.service';
import { usuarioPublico } from '../users/users.service';

class AlterarPapelDto {
  @IsIn(['CLIENTE', 'DONO_HOTEL', 'ADMIN'])
  papel!: Papel;
}

@Controller('admin')
@UseGuards(AuthGuard)
@Papeis('ADMIN')
export class AdminController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('resumo')
  async resumo() {
    const [porPapel, hoteis, hoteisAtivos, pets, pedidos] = await Promise.all([
      this.prisma.user.groupBy({ by: ['papel'], _count: { _all: true } }),
      this.prisma.hotel.count(),
      this.prisma.hotel.count({ where: { ativo: true } }),
      this.prisma.pet.count(),
      this.prisma.order.aggregate({
        _count: { _all: true },
        _sum: { total: true },
      }),
    ]);

    const usuarios = { CLIENTE: 0, DONO_HOTEL: 0, ADMIN: 0 };
    for (const linha of porPapel) usuarios[linha.papel] = linha._count._all;

    return {
      usuarios,
      hoteis,
      hoteisAtivos,
      pets,
      pedidos: pedidos._count._all,
      faturamento: Number(pedidos._sum.total ?? 0),
    };
  }

  @Get('usuarios')
  async usuarios() {
    const usuarios = await this.prisma.user.findMany({
      orderBy: { id: 'asc' },
      include: {
        _count: { select: { hoteis: true, pets: true, pedidos: true } },
      },
    });
    return usuarios.map((u) => ({
      ...usuarioPublico(u),
      criadoEm: u.criadoEm,
      totais: u._count,
    }));
  }

  @Patch('usuarios/:id/papel')
  async alterarPapel(
    @UsuarioAtual() atual: UsuarioToken,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AlterarPapelDto,
  ) {
    if (id === atual.id && dto.papel !== 'ADMIN') {
      throw new BadRequestException(
        'Você não pode remover o seu próprio acesso de ADM',
      );
    }
    const existe = await this.prisma.user.findUnique({ where: { id } });
    if (!existe)
      throw new NotFoundException(`Nenhum usuário encontrado com o id ${id}`);

    const user = await this.prisma.user.update({
      where: { id },
      data: { papel: dto.papel },
    });
    return usuarioPublico(user);
  }

  @Get('pedidos')
  async pedidos() {
    const pedidos = await this.prisma.order.findMany({
      orderBy: { id: 'desc' },
      take: 100,
      include: {
        itens: { select: { nomeHotel: true, diarias: true } },
        user: { select: { nome: true, sobrenome: true, email: true } },
      },
    });
    return pedidos.map((p) => ({
      ...p,
      subtotal: Number(p.subtotal),
      desconto: Number(p.desconto),
      total: Number(p.total),
    }));
  }
}
