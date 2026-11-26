import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { UsuarioToken } from '../auth/auth.guard';
import { normalizarCep } from '../common/endereco.dto';
import { GeoService, PartesEndereco } from '../geo/geo.service';
import { PrismaService } from '../prisma/prisma.service';
import { AddFotoDto, CreateHotelDto, UpdateHotelDto } from './dto/hotel.dto';

export const MAX_FOTOS = 15;
const MAX_BYTES_FOTO = 3 * 1024 * 1024;
const CAMPOS_ENDERECO = [
  'cep',
  'logradouro',
  'numero',
  'bairro',
  'cidade',
  'uf',
] as const;

// Nunca devolve os bytes das fotos nas listagens, só o necessário para montar a url
const selectFoto = { id: true, url: true, ordem: true } as const;

export function urlDaFoto(foto: { id: number; url: string | null }): string {
  return foto.url ?? `/fotos/${foto.id}`;
}

// Texto curto exibido nos cards e no carrinho ("Cidade - UF")
function resumoEndereco(dados: {
  cidade?: string | null;
  uf?: string | null;
  logradouro?: string | null;
}) {
  const cidade = [dados.cidade, dados.uf].filter(Boolean).join(' - ');
  return (cidade || dados.logradouro || 'Endereço não informado').slice(0, 200);
}

type HotelComFotos = {
  preco: unknown;
  fotos: { id: number; url: string | null; ordem: number }[];
} & Record<string, unknown>;

@Injectable()
export class HotelsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly geo: GeoService,
  ) {}

  private formatar(hotel: HotelComFotos) {
    return {
      ...hotel,
      preco: Number(hotel.preco),
      fotos: hotel.fotos.map((foto) => ({ ...foto, url: urlDaFoto(foto) })),
    };
  }

  private escopo(usuario: UsuarioToken) {
    return usuario.papel === 'ADMIN' ? {} : { donoId: usuario.id };
  }

  async listarGerenciaveis(usuario: UsuarioToken) {
    const hoteis = await this.prisma.hotel.findMany({
      where: this.escopo(usuario),
      include: {
        fotos: {
          select: selectFoto,
          orderBy: [{ ordem: 'asc' }, { id: 'asc' }],
        },
        dono: {
          select: { id: true, nome: true, sobrenome: true, email: true },
        },
      },
      orderBy: { id: 'asc' },
    });
    return hoteis.map((hotel) => this.formatar(hotel));
  }

  async buscarGerenciavel(usuario: UsuarioToken, id: number) {
    const hotel = await this.prisma.hotel.findUnique({
      where: { id },
      include: {
        fotos: {
          select: selectFoto,
          orderBy: [{ ordem: 'asc' }, { id: 'asc' }],
        },
        dono: {
          select: { id: true, nome: true, sobrenome: true, email: true },
        },
      },
    });

    if (!hotel) {
      throw new NotFoundException(`Nenhum hotel encontrado com o id ${id}`);
    }
    if (usuario.papel !== 'ADMIN' && hotel.donoId !== usuario.id) {
      throw new ForbiddenException('Este hotel pertence a outro dono');
    }

    return this.formatar(hotel);
  }

  private async validarDono(donoId: number) {
    const dono = await this.prisma.user.findUnique({ where: { id: donoId } });
    if (!dono || dono.papel === 'CLIENTE') {
      throw new BadRequestException(
        'O dono precisa ser um usuário com perfil de dono de hotel ou ADM',
      );
    }
  }

  async criar(usuario: UsuarioToken, dto: CreateHotelDto) {
    const { donoId: donoInformado, ...dados } = dto;
    const donoId =
      usuario.papel === 'ADMIN' && donoInformado ? donoInformado : usuario.id;
    if (donoId !== usuario.id) await this.validarDono(donoId);

    const cep = normalizarCep(dados.cep);
    const uf = dados.uf?.toUpperCase();
    let { latitude, longitude } = dados;

    if (latitude === undefined || longitude === undefined) {
      const coordenadas = await this.geo.buscarEndereco({ ...dados, cep, uf });
      latitude = coordenadas?.latitude;
      longitude = coordenadas?.longitude;
    }

    const hotel = await this.prisma.hotel.create({
      data: {
        ...dados,
        cep,
        uf,
        latitude,
        longitude,
        servicos: dados.servicos ?? [],
        endereco: resumoEndereco({ ...dados, uf }),
        donoId,
      },
    });

    return this.buscarGerenciavel(usuario, hotel.id);
  }

  async atualizar(usuario: UsuarioToken, id: number, dto: UpdateHotelDto) {
    const atual = await this.buscarGerenciavel(usuario, id);
    const { donoId, ...dados } = dto;

    const dadosDono: { donoId?: number } = {};
    if (donoId !== undefined && usuario.papel === 'ADMIN') {
      await this.validarDono(donoId);
      dadosDono.donoId = donoId;
    }

    const cep = dados.cep !== undefined ? normalizarCep(dados.cep) : undefined;
    const uf = dados.uf !== undefined ? dados.uf.toUpperCase() : undefined;
    const mesclado: PartesEndereco = {
      ...atual,
      ...dados,
      ...(cep ? { cep } : {}),
      ...(uf ? { uf } : {}),
    };

    let { latitude, longitude } = dados;
    const mudouEndereco = CAMPOS_ENDERECO.some(
      (campo) => dados[campo] !== undefined && dados[campo] !== atual[campo],
    );
    if (mudouEndereco && (latitude === undefined || longitude === undefined)) {
      const coordenadas = await this.geo.buscarEndereco(mesclado);
      if (coordenadas) ({ latitude, longitude } = coordenadas);
    }

    await this.prisma.hotel.update({
      where: { id },
      data: {
        ...dados,
        ...dadosDono,
        cep,
        uf,
        latitude,
        longitude,
        endereco: resumoEndereco(mesclado),
      },
    });

    return this.buscarGerenciavel(usuario, id);
  }

  async remover(usuario: UsuarioToken, id: number) {
    await this.buscarGerenciavel(usuario, id);
    await this.prisma.hotel.delete({ where: { id } });
    return { ok: true };
  }

  // A primeira foto (menor ordem) vira a capa usada nos cards e no carrinho
  private async atualizarCapa(hotelId: number) {
    const capa = await this.prisma.hotelFoto.findFirst({
      where: { hotelId },
      select: selectFoto,
      orderBy: [{ ordem: 'asc' }, { id: 'asc' }],
    });
    await this.prisma.hotel.update({
      where: { id: hotelId },
      data: { fotoUrl: capa ? urlDaFoto(capa) : null },
    });
  }

  async adicionarFoto(usuario: UsuarioToken, hotelId: number, dto: AddFotoDto) {
    const hotel = await this.buscarGerenciavel(usuario, hotelId);

    if (hotel.fotos.length >= MAX_FOTOS) {
      throw new BadRequestException(
        `Cada hotel pode ter no máximo ${MAX_FOTOS} fotos`,
      );
    }

    let dados: Uint8Array<ArrayBuffer> | undefined;
    if (dto.dados) {
      if (!dto.mimeType) {
        throw new BadRequestException(
          'Informe o tipo da imagem (jpeg, png ou webp)',
        );
      }
      const base64 = dto.dados.replace(/^data:[^;]+;base64,/, '');
      const buffer = Buffer.from(base64, 'base64');
      if (buffer.length === 0) throw new BadRequestException('Imagem inválida');
      if (buffer.length > MAX_BYTES_FOTO) {
        throw new BadRequestException('A imagem deve ter no máximo 3 MB');
      }
      dados = new Uint8Array(buffer);
    } else if (!dto.url) {
      throw new BadRequestException('Envie um arquivo de imagem ou uma URL');
    }

    const ultima = hotel.fotos.at(-1);
    const foto = await this.prisma.hotelFoto.create({
      data: {
        hotelId,
        url: dados ? null : dto.url,
        dados,
        mimeType: dados ? dto.mimeType : null,
        ordem: ultima ? ultima.ordem + 1 : 0,
      },
      select: selectFoto,
    });

    await this.atualizarCapa(hotelId);
    return { ...foto, url: urlDaFoto(foto) };
  }

  async removerFoto(usuario: UsuarioToken, hotelId: number, fotoId: number) {
    await this.buscarGerenciavel(usuario, hotelId);
    const { count } = await this.prisma.hotelFoto.deleteMany({
      where: { id: fotoId, hotelId },
    });
    if (count === 0) throw new NotFoundException('Foto não encontrada');
    await this.atualizarCapa(hotelId);
    return { ok: true };
  }

  async definirCapa(usuario: UsuarioToken, hotelId: number, fotoId: number) {
    const hotel = await this.buscarGerenciavel(usuario, hotelId);
    if (!hotel.fotos.some((foto) => foto.id === fotoId)) {
      throw new NotFoundException('Foto não encontrada');
    }

    const novaOrdem = [
      fotoId,
      ...hotel.fotos.map((f) => f.id).filter((id) => id !== fotoId),
    ];
    await this.prisma.$transaction(
      novaOrdem.map((id, ordem) =>
        this.prisma.hotelFoto.update({ where: { id }, data: { ordem } }),
      ),
    );
    await this.atualizarCapa(hotelId);
    return this.buscarGerenciavel(usuario, hotelId);
  }

  async arquivoDaFoto(id: number) {
    const foto = await this.prisma.hotelFoto.findUnique({ where: { id } });
    if (!foto) throw new NotFoundException('Foto não encontrada');
    return foto;
  }

  // Reservas (itens de pedidos pagos) dos hotéis que o usuário administra
  async reservas(usuario: UsuarioToken) {
    const hoteis = await this.prisma.hotel.findMany({
      where: this.escopo(usuario),
      select: { id: true },
    });

    const itens = await this.prisma.orderItem.findMany({
      where: { hotelId: { in: hoteis.map((h) => h.id) } },
      include: {
        order: {
          select: {
            id: true,
            criadoEm: true,
            formaPagamento: true,
            user: { select: { nome: true, sobrenome: true, email: true } },
          },
        },
      },
      orderBy: { id: 'desc' },
      take: 200,
    });

    return itens.map((item) => ({
      ...item,
      precoUnitario: Number(item.precoUnitario),
      subtotal: Number(item.subtotal),
    }));
  }
}
