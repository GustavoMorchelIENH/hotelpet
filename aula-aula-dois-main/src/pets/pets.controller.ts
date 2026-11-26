import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard, UsuarioAtual } from '../auth/auth.guard';
import type { UsuarioToken } from '../auth/auth.guard';
import { CreatePetDto, UpdatePetDto } from './dto/create-pet.dto';
import { PetsService } from './pets.service';

@Controller('pets')
@UseGuards(AuthGuard)
export class PetsController {
  constructor(private readonly petsService: PetsService) {}

  @Get()
  listar(@UsuarioAtual() usuario: UsuarioToken) {
    return this.petsService.listar(usuario.id);
  }

  @Post()
  criar(@UsuarioAtual() usuario: UsuarioToken, @Body() dto: CreatePetDto) {
    return this.petsService.criar(usuario.id, dto);
  }

  @Patch(':id')
  atualizar(
    @UsuarioAtual() usuario: UsuarioToken,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePetDto,
  ) {
    return this.petsService.atualizar(usuario.id, id, dto);
  }

  @Delete(':id')
  remover(
    @UsuarioAtual() usuario: UsuarioToken,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.petsService.remover(usuario.id, id);
  }
}
