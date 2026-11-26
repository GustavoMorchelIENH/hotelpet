import { Module } from '@nestjs/common';
import { GeoModule } from '../geo/geo.module';
import { FotosController, HotelsController } from './hotels.controller';
import { HotelsService } from './hotels.service';

@Module({
  imports: [GeoModule],
  controllers: [HotelsController, FotosController],
  providers: [HotelsService],
})
export class HotelsModule {}
