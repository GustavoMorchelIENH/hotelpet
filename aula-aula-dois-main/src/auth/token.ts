import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Papel } from '../generated/prisma/enums';

export interface UsuarioToken {
  id: number;
  papel: Papel;
}

const VALIDADE_MS = 7 * 24 * 60 * 60 * 1000;

function segredo(): string {
  const valor = process.env.AUTH_SECRET;
  if (valor) return valor;
  if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
    throw new Error('A variável de ambiente AUTH_SECRET não está definida');
  }
  return 'hotelpet-segredo-de-desenvolvimento';
}

function assinar(conteudo: string): string {
  return createHmac('sha256', segredo()).update(conteudo).digest('base64url');
}

// Token no formato <payload base64url>.<assinatura HMAC>, sem dependências externas
export function gerarToken(usuario: UsuarioToken): string {
  const payload = Buffer.from(
    JSON.stringify({ ...usuario, exp: Date.now() + VALIDADE_MS }),
  ).toString('base64url');
  return `${payload}.${assinar(payload)}`;
}

export function lerToken(token: string): UsuarioToken | null {
  const [payload, assinatura] = token.split('.');
  if (!payload || !assinatura) return null;

  const esperada = Buffer.from(assinar(payload));
  const recebida = Buffer.from(assinatura);
  if (
    esperada.length !== recebida.length ||
    !timingSafeEqual(esperada, recebida)
  ) {
    return null;
  }

  try {
    const dados = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (typeof dados.exp !== 'number' || dados.exp < Date.now()) return null;
    return { id: dados.id, papel: dados.papel };
  } catch {
    return null;
  }
}
