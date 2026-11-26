import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AuthGuard, Papeis } from '../auth/auth.guard';
import { GeoService } from './geo.service';

@Controller('geo')
@UseGuards(AuthGuard)
@Papeis('DONO_HOTEL', 'ADMIN')
export class GeoController {
  constructor(private readonly geoService: GeoService) {}

  @Get('buscar')
  async buscar(@Query('q') consulta = '') {
    return (
      (await this.geoService.buscar(consulta)) ?? {
        latitude: null,
        longitude: null,
      }
    );
  }
}
