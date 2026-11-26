import { Injectable, Logger } from '@nestjs/common';

export interface Coordenadas {
  latitude: number;
  longitude: number;
}

export interface PartesEndereco {
  logradouro?: string | null;
  numero?: string | null;
  bairro?: string | null;
  cidade?: string | null;
  uf?: string | null;
  cep?: string | null;
}

@Injectable()
export class GeoService {
  private readonly logger = new Logger(GeoService.name);

  // Nominatim (OpenStreetMap): gratuito, sem chave, mas exige um User-Agent identificando o app
  async buscar(consulta: string): Promise<Coordenadas | null> {
    if (!consulta.trim()) return null;

    const url = new URL('https://nominatim.openstreetmap.org/search');
    url.searchParams.set('format', 'json');
    url.searchParams.set('limit', '1');
    url.searchParams.set('countrycodes', 'br');
    url.searchParams.set('q', consulta);

    try {
      const resposta = await fetch(url, {
        headers: { 'User-Agent': 'HotelPet/1.0', 'Accept-Language': 'pt-BR' },
        signal: AbortSignal.timeout(6000),
      });
      const dados = (await resposta.json()) as { lat: string; lon: string }[];
      if (!Array.isArray(dados) || dados.length === 0) return null;
      return {
        latitude: Number(dados[0].lat),
        longitude: Number(dados[0].lon),
      };
    } catch (erro) {
      this.logger.warn(`Falha ao geocodificar "${consulta}": ${erro}`);
      return null;
    }
  }

  // Tenta do mais preciso (rua e número) ao mais genérico (cidade)
  async buscarEndereco(partes: PartesEndereco): Promise<Coordenadas | null> {
    const rua = [partes.logradouro, partes.numero].filter(Boolean).join(', ');
    const cidade = [partes.cidade, partes.uf].filter(Boolean).join(' - ');
    const tentativas = [
      [rua, partes.bairro, cidade].filter(Boolean).join(', '),
      [rua, cidade].filter(Boolean).join(', '),
      partes.cep ?? '',
      cidade,
    ];

    for (const consulta of [...new Set(tentativas)]) {
      const resultado = await this.buscar(consulta);
      if (resultado) return resultado;
    }
    return null;
  }
}
