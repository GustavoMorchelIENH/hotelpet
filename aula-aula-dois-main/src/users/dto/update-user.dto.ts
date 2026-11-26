import {
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { EnderecoDto } from '../../common/endereco.dto';

// O perfil (papel) não pode ser alterado aqui: só o ADM troca, em /admin/usuarios/:id/papel
export class UpdateUserDto extends EnderecoDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(67)
  nome?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(67)
  sobrenome?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @MinLength(8)
  @MaxLength(67)
  senha?: string;
}
