import {
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
} from 'class-validator';

// Campos de endereço compartilhados pelo cadastro de usuário e de hotel (preenchidos via ViaCEP)
export class EnderecoDto {
  @IsOptional()
  @Matches(/^\d{5}-?\d{3}$/, { message: 'CEP inválido' })
  cep?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  logradouro?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  numero?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  complemento?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  bairro?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  cidade?: string;

  @IsOptional()
  @Length(2, 2, { message: 'UF deve ter 2 letras' })
  uf?: string;
}

export function normalizarCep(cep?: string): string | undefined {
  if (!cep) return cep;
  const digitos = cep.replace(/\D/g, '');
  return `${digitos.slice(0, 5)}-${digitos.slice(5)}`;
}
