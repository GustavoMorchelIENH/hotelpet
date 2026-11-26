import { Injectable, NotFoundException } from '@nestjs/common';
import { BreedsService } from '../breeds/breeds.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePetDto, UpdatePetDto } from './dto/create-pet.dto';

type PetDoBanco = { peso: unknown; raca: string } & Record<string, unknown>;

@Injectable()
export class PetsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly breeds: BreedsService,
  ) {}

  // Junta o pet com a ficha da raça, para o front mostrar porte, temperamento etc.
  private async formatar(pet: PetDoBanco) {
    const ficha = await this.breeds.buscar(pet.raca).catch(() => null);
    return { ...pet, peso: Number(pet.peso), ficha };
  }

  async listar(userId: number) {
    const pets = await this.prisma.pet.findMany({
      where: { userId },
      orderBy: { id: 'asc' },
    });
    return Promise.all(pets.map((pet) => this.formatar(pet)));
  }

  async criar(userId: number, dto: CreatePetDto) {
    const raca = await this.breeds.buscar(dto.raca);
    const pet = await this.prisma.pet.create({
      data: { ...dto, userId, racaNome: raca.nome },
    });
    return this.formatar(pet);
  }

  async atualizar(userId: number, id: number, dto: UpdatePetDto) {
    await this.buscar(userId, id);
    const racaNome = dto.raca
      ? (await this.breeds.buscar(dto.raca)).nome
      : undefined;

    const pet = await this.prisma.pet.update({
      where: { id },
      data: { ...dto, ...(racaNome ? { racaNome } : {}) },
    });
    return this.formatar(pet);
  }

  async remover(userId: number, id: number) {
    await this.buscar(userId, id);
    await this.prisma.pet.delete({ where: { id } });
    return { ok: true };
  }

  private async buscar(userId: number, id: number) {
    const pet = await this.prisma.pet.findFirst({ where: { id, userId } });
    if (!pet) {
      throw new NotFoundException(`Nenhum pet encontrado com o id ${id}`);
    }
    return pet;
  }
}
