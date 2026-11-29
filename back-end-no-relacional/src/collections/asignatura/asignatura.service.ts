import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { CounterService } from '../../database/counter.service.js';
import { Asignatura } from './asignatura.schema.js';

@Injectable()
export class AsignaturaService {
  constructor(
    @InjectModel(Asignatura.name)
    private readonly asignaturas: Model<Asignatura>,
    private readonly counterService: CounterService,
  ) {}

  findAll() {
    return this.asignaturas.find().lean().exec();
  }

  findById(id: number) {
    return this.asignaturas.findOne({ _id: id }).lean().exec();
  }

  async findOrCreate(codigo: string, nombre: string): Promise<number> {
    const subject =
      (codigo
        ? await this.asignaturas.findOne({ codigo }).exec()
        : null) ?? (await this.asignaturas.findOne({ nombre }).exec());

    if (subject) {
      if (subject.nombre !== nombre || (codigo && subject.codigo !== codigo)) {
        await this.asignaturas.updateOne(
          { _id: subject._id },
          { $set: { nombre, ...(codigo ? { codigo } : {}) } },
        );
      }
      return subject._id;
    }

    const lastSubject = await this.asignaturas
      .findOne()
      .sort({ _id: -1 })
      .select({ _id: 1 })
      .lean()
      .exec();
    const id = await this.counterService.nextId(
      'Asignatura',
      Number(lastSubject?._id ?? 0),
    );
    await this.asignaturas.create({
      _id: id,
      codigo: codigo || undefined,
      nombre,
      generacion: 0,
    });
    return id;
  }
}