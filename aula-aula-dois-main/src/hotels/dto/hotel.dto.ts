import { PartialType } from '@nestjs/mapped-types';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsLatitude,
  IsLongitude,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { EnderecoDto } from '../../common/endereco.dto';

export class CreateHotelDto extends EnderecoDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  nome!: string;

  @IsString()
  @MinLength(10, {
    message: 'Escreva uma descrição com pelo menos 10 caracteres',
  })
  @MaxLength(5000)
  descricao!: string;

  @IsInt()
  @Min(1)
  @Max(5)
  estrelas!: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(1)
  @Max(99999)
  preco!: number;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  telefone?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @IsString({ each: true })
  @MaxLength(60, { each: true })
  servicos?: string[];

  @IsOptional()
  @IsLatitude()
  latitude?: number;

  @IsOptional()
  @IsLongitude()
  longitude?: number;

  @IsOptional()
  @IsBoolean()
  ativo?: boolean;

  // Só o ADM pode transferir o hotel para outro dono
  @IsOptional()
  @IsInt()
  donoId?: number;
}

export class UpdateHotelDto extends PartialType(CreateHotelDto) {}

export const TIPOS_IMAGEM = ['image/jpeg', 'image/png', 'image/webp'] as const;

// Envie "dados" (imagem em base64) para upload ou "url" para uma foto já hospedada
export class AddFotoDto {
  @IsOptional()
  @IsUrl({ protocols: ['https'], require_protocol: true })
  @MaxLength(500)
  url?: string;

  @IsOptional()
  @IsString()
  dados?: string;

  @IsOptional()
  @IsIn(TIPOS_IMAGEM)
  mimeType?: (typeof TIPOS_IMAGEM)[number];
}
