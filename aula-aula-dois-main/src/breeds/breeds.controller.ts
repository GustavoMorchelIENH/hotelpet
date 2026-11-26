import { Controller, Get, Query } from '@nestjs/common';
import { BreedsService } from './breeds.service';

@Controller('breeds')
export class BreedsController {
  constructor(private readonly breedsService: BreedsService) {}

  @Get()
  listar() {
    return this.breedsService.listar();
  }

  // A chave tem barra (ex.: bulldog/french), por isso vai na query string
  @Get('ficha')
  ficha(@Query('raca') raca: string) {
    return this.breedsService.buscar(raca);
  }

  @Get('imagem')
  imagem(@Query('raca') raca: string) {
    return this.breedsService.imagem(raca);
  }
}
