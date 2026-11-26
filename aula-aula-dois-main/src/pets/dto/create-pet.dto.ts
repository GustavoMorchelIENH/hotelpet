import { PartialType } from '@nestjs/mapped-types';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreatePetDto {
  @IsString()
  @MinLength(1)
  @MaxLength(60)
  nome!: string;

  // Chave da raça na Dog CEO (ex.: "bulldog/french"); validada contra a API no serviço
  @IsString()
  @MaxLength(60)
  raca!: string;

  @IsIn(['macho', 'femea'])
  sexo!: 'macho' | 'femea';

  @IsInt()
  @Min(0)
  @Max(30)
  idade!: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.5)
  @Max(120)
  peso!: number;

  @IsOptional()
  @IsBoolean()
  castrado?: boolean;

  @IsOptional()
  @IsBoolean()
  vacinado?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  observacoes?: string;

  @IsOptional()
  @Matches(/^https:\/\/images\.dog\.ceo\//, {
    message: 'A foto deve vir da Dog CEO',
  })
  @MaxLength(500)
  fotoUrl?: string;
}

export class UpdatePetDto extends PartialType(CreatePetDto) {}
