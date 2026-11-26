import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { AuthGuard, Papeis, UsuarioAtual } from '../auth/auth.guard';
import type { UsuarioToken } from '../auth/auth.guard';
import { AddFotoDto, CreateHotelDto, UpdateHotelDto } from './dto/hotel.dto';
import { HotelsService } from './hotels.service';

// Gestão de hotéis: dono vê só os próprios, ADM vê todos
@Controller('hotels')
@UseGuards(AuthGuard)
@Papeis('DONO_HOTEL', 'ADMIN')
export class HotelsController {
  constructor(private readonly hotelsService: HotelsService) {}

  @Get('gerenciar')
  listar(@UsuarioAtual() usuario: UsuarioToken) {
    return this.hotelsService.listarGerenciaveis(usuario);
  }

  @Get('reservas')
  reservas(@UsuarioAtual() usuario: UsuarioToken) {
    return this.hotelsService.reservas(usuario);
  }

  @Get('gerenciar/:id')
  buscar(
    @UsuarioAtual() usuario: UsuarioToken,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.hotelsService.buscarGerenciavel(usuario, id);
  }

  @Post()
  criar(@UsuarioAtual() usuario: UsuarioToken, @Body() dto: CreateHotelDto) {
    return this.hotelsService.criar(usuario, dto);
  }

  @Patch(':id')
  atualizar(
    @UsuarioAtual() usuario: UsuarioToken,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateHotelDto,
  ) {
    return this.hotelsService.atualizar(usuario, id, dto);
  }

  @Delete(':id')
  remover(
    @UsuarioAtual() usuario: UsuarioToken,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.hotelsService.remover(usuario, id);
  }

  @Post(':id/fotos')
  adicionarFoto(
    @UsuarioAtual() usuario: UsuarioToken,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AddFotoDto,
  ) {
    return this.hotelsService.adicionarFoto(usuario, id, dto);
  }

  @Post(':id/fotos/:fotoId/capa')
  definirCapa(
    @UsuarioAtual() usuario: UsuarioToken,
    @Param('id', ParseIntPipe) id: number,
    @Param('fotoId', ParseIntPipe) fotoId: number,
  ) {
    return this.hotelsService.definirCapa(usuario, id, fotoId);
  }

  @Delete(':id/fotos/:fotoId')
  removerFoto(
    @UsuarioAtual() usuario: UsuarioToken,
    @Param('id', ParseIntPipe) id: number,
    @Param('fotoId', ParseIntPipe) fotoId: number,
  ) {
    return this.hotelsService.removerFoto(usuario, id, fotoId);
  }
}

// Serve as fotos enviadas por upload (públicas, usadas nas páginas dos hotéis)
@Controller('fotos')
export class FotosController {
  constructor(private readonly hotelsService: HotelsService) {}

  @Get(':id')
  async servir(@Param('id', ParseIntPipe) id: number, @Res() res: Response) {
    const foto = await this.hotelsService.arquivoDaFoto(id);

    if (!foto.dados) {
      return res.redirect(foto.url ?? '/');
    }

    res.set({
      'Content-Type': foto.mimeType ?? 'image/jpeg',
      'Cache-Control': 'public, max-age=86400',
      'X-Content-Type-Options': 'nosniff',
    });
    res.send(Buffer.from(foto.dados));
  }
}
