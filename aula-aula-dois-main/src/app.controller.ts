import { Controller, Get, Header, Param, ParseIntPipe } from '@nestjs/common';
import { AppService } from './app.service';
import {
  paginaAdmin,
  paginaFormHotel,
  paginaMeusPets,
  paginaPainel,
} from './views/area';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @Header('Content-Type', 'text/html; charset=utf-8')
  async getHello(): Promise<string> {
    return this.appService.getHello();
  }

  @Get('hotel/:id')
  @Header('Content-Type', 'text/html; charset=utf-8')
  getHotel(@Param('id', ParseIntPipe) id: number): Promise<string> {
    return this.appService.getHotel(id);
  }

  @Get('carrinho')
  @Header('Content-Type', 'text/html; charset=utf-8')
  getCarrinho(): string {
    return this.appService.getCarrinho();
  }

  @Get('checkout')
  @Header('Content-Type', 'text/html; charset=utf-8')
  getCheckout(): string {
    return this.appService.getCheckout();
  }

  @Get('pedidos')
  @Header('Content-Type', 'text/html; charset=utf-8')
  getPedidos(): string {
    return this.appService.getPedidos();
  }

  @Get('perfil')
  @Header('Content-Type', 'text/html; charset=utf-8')
  getPerfil(): string {
    return this.appService.getPerfil();
  }

  @Get('pedido/:id')
  @Header('Content-Type', 'text/html; charset=utf-8')
  getPedido(@Param('id', ParseIntPipe) id: number): string {
    return this.appService.getPedido(id);
  }

  @Get('meus-pets')
  @Header('Content-Type', 'text/html; charset=utf-8')
  getMeusPets(): string {
    return paginaMeusPets();
  }

  @Get('painel')
  @Header('Content-Type', 'text/html; charset=utf-8')
  getPainel(): string {
    return paginaPainel();
  }

  @Get('painel/hotel/novo')
  @Header('Content-Type', 'text/html; charset=utf-8')
  getNovoHotel(): string {
    return paginaFormHotel(null);
  }

  @Get('painel/hotel/:id')
  @Header('Content-Type', 'text/html; charset=utf-8')
  getEditarHotel(@Param('id', ParseIntPipe) id: number): string {
    return paginaFormHotel(id);
  }

  @Get('admin')
  @Header('Content-Type', 'text/html; charset=utf-8')
  getAdmin(): string {
    return paginaAdmin();
  }
}
