import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { CounterService } from '../../database/counter.service.js';
import { Edificio } from './edificio.schema.js';

@Injectable()
export class EdificioService {
  constructor(
    @InjectModel(Edificio.name)
    private readonly edificios: Model<Edificio>,
    private readonly counterService: CounterService,
  ) {}

  findAll() {
    return this.edificios.find().lean().exec();
  }

  findById(id: number) {
    return this.edificios.findOne({ _id: id }).lean().exec();
  }

  async findOrCreate(nombre: string, direccion: string): Promise<number> {
    const existing = await this.edificios.findOne({ nombre, direccion }).exec();
    if (existing) return existing._id;

    const lastBuilding = await this.edificios
      .findOne()
      .sort({ _id: -1 })
      .select({ _id: 1 })
      .lean()
      .exec();
    const id = await this.counterService.nextId(
      'Edificio',
      Number(lastBuilding?._id ?? 0),
    );
    const created = await this.edificios.create({ _id: id, nombre, direccion });
    return created._id;
  }

  async create(data: { nombre: string; direccion: string }) {
    const nombre = String(data?.nombre ?? '').trim();
    const direccion = String(data?.direccion ?? '').trim();
    if (!nombre || nombre.length > 100 || !direccion || direccion.length > 120) {
      throw new BadRequestException('Nombre y dirección del edificio son obligatorios.');
    }

    const id = await this.findOrCreate(nombre, direccion);
    return this.edificios.findOne({ _id: id }).lean().exec();
  }
}