import { Module } from '@nestjs/common';
import { BreedsModule } from '../breeds/breeds.module';
import { PetsController } from './pets.controller';
import { PetsService } from './pets.service';

@Module({
  imports: [BreedsModule],
  controllers: [PetsController],
  providers: [PetsService],
})
export class PetsModule {}
