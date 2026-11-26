import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { FICHAS, FichaRaca, nomePadrao } from './fichas';

const DOG_CEO = 'https://dog.ceo/api';
const CACHE_MS = 24 * 60 * 60 * 1000;

export interface Raca extends Partial<FichaRaca> {
  chave: string;
  nome: string;
  temFicha: boolean;
}

@Injectable()
export class BreedsService {
  private readonly logger = new Logger(BreedsService.name);
  private cache: { racas: Raca[]; ate: number } | null = null;

  private montar(chave: string): Raca {
    const ficha = FICHAS[chave];
    return ficha
      ? { chave, ...ficha, temFicha: true }
      : { chave, nome: nomePadrao(chave), temFicha: false };
  }

  private ordenar(racas: Raca[]): Raca[] {
    return racas.sort((a, b) => {
      if (a.chave === 'mix') return -1;
      if (b.chave === 'mix') return 1;
      return a.nome.localeCompare(b.nome, 'pt-BR');
    });
  }

  // Lista de raças da Dog CEO (em cache por 24h); se a API cair, usa as fichas locais
  async listar(): Promise<Raca[]> {
    if (this.cache && this.cache.ate > Date.now()) return this.cache.racas;

    try {
      const resposta = await fetch(`${DOG_CEO}/breeds/list/all`, {
        signal: AbortSignal.timeout(5000),
      });
      const dados = (await resposta.json()) as {
        message: Record<string, string[]>;
      };
      const chaves = Object.entries(dados.message).flatMap(
        ([raca, subracas]) =>
          subracas.length ? subracas.map((sub) => `${raca}/${sub}`) : [raca],
      );
      // "poodle" genérico não existe na Dog CEO, mas ajuda quando o tutor não sabe o tamanho
      chaves.push('poodle');

      const racas = this.ordenar(chaves.map((chave) => this.montar(chave)));
      this.cache = { racas, ate: Date.now() + CACHE_MS };
      return racas;
    } catch (erro) {
      this.logger.warn(`Dog CEO indisponível, usando fichas locais: ${erro}`);
      if (this.cache) return this.cache.racas;
      return this.ordenar(
        Object.keys(FICHAS).map((chave) => this.montar(chave)),
      );
    }
  }

  async buscar(chave: string): Promise<Raca> {
    const raca = (await this.listar()).find((r) => r.chave === chave);
    if (!raca) {
      throw new NotFoundException(`Raça "${chave}" não encontrada na Dog CEO`);
    }
    return raca;
  }

  async imagem(chave: string): Promise<{ url: string | null }> {
    await this.buscar(chave);
    const caminho = chave === 'poodle' ? 'poodle/standard' : chave;

    try {
      const resposta = await fetch(
        `${DOG_CEO}/breed/${caminho}/images/random`,
        { signal: AbortSignal.timeout(5000) },
      );
      const dados = (await resposta.json()) as {
        message: string;
        status: string;
      };
      return { url: dados.status === 'success' ? dados.message : null };
    } catch {
      return { url: null };
    }
  }
}
