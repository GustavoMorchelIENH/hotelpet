import {
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { EnderecoDto } from '../../common/endereco.dto';

export const TIPOS_CONTA = ['CLIENTE', 'DONO_HOTEL'] as const;

export class CreateUserDto extends EnderecoDto {
  @IsString()
  @MinLength(2)
  @MaxLength(67)
  nome!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(67)
  sobrenome!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(67)
  senha!: string;

  // ADM nunca é escolhido no cadastro: vem do ADMIN_EMAIL ou de outro ADM
  @IsOptional()
  @IsIn(TIPOS_CONTA)
  tipoConta?: (typeof TIPOS_CONTA)[number];
}
