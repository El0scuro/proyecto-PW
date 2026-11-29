import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { CounterService } from '../../database/counter.service.js';
import { Horario } from './horario.schema.js';

export interface ScheduleInput {
  _id_sala: number;
  dia: string;
  inicio: string;
  final: string;
}

@Injectable()
export class HorarioService {
  constructor(
    @InjectModel(Horario.name)
    private readonly horarios: Model<Horario>,
    private readonly counterService: CounterService,
  ) {}

  findAll() {
    return this.horarios.find().lean().exec();
  }

  findById(id: number) {
    return this.horarios.findOne({ _id: id }).lean().exec();
  }

  async hasSchedulesForRoom(roomId: number): Promise<boolean> {
    return Boolean(await this.horarios.exists({ _id_sala: roomId }));
  }

  async ensureNoConflict(
    roomId: number,
    dia: string,
    inicio: string,
    final: string,
    excludedScheduleId?: number,
  ): Promise<void> {
    const schedules = await this.horarios
      .find({
        _id_sala: roomId,
        dia,
        inicio: { $lt: final },
        final: { $gt: inicio },
        ...(excludedScheduleId === undefined
          ? {}
          : { _id: { $ne: excludedScheduleId } }),
      })
      .lean()
      .exec();
    const conflict = schedules[0];

    if (conflict) {
      throw new ConflictException(
        `La sala ya está ocupada entre ${conflict.inicio} y ${conflict.final}.`,
      );
    }
  }

  async create(data: ScheduleInput): Promise<number> {
    const lastSchedule = await this.horarios
      .findOne()
      .sort({ _id: -1 })
      .select({ _id: 1 })
      .lean()
      .exec();
    const id = await this.counterService.nextId(
      'Horario',
      Number(lastSchedule?._id ?? 0),
    );
    await this.horarios.create({ _id: id, ...data });
    return id;
  }

  async update(id: number, data: ScheduleInput): Promise<void> {
    const result = await this.horarios.updateOne({ _id: id }, { $set: data });
    if (!result.matchedCount) {
      throw new NotFoundException('No se encontró el horario de la clase.');
    }
  }

  async delete(id: number): Promise<void> {
    await this.horarios.deleteOne({ _id: id });
  }
}