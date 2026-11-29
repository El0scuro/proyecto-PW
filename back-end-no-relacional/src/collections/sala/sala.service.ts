import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { CounterService } from '../../database/counter.service.js';
import { mergePatch } from '../../common/merge-patch.js';
import { EdificioService } from '../edificio/edificio.service.js';
import { HorarioService } from '../horario/horario.service.js';
import { Sala } from './sala.schema.js';

export interface RoomInput {
  numero: string;
  piso: number;
  edificio: string;
  direccion: string;
}

export interface RoomRecord extends RoomInput {
  id: string;
}

@Injectable()
export class SalaService {
  constructor(
    @InjectModel(Sala.name)
    private readonly salas: Model<Sala>,
    private readonly edificios: EdificioService,
    private readonly horarios: HorarioService,
    private readonly counterService: CounterService,
  ) {}

  async findAll(): Promise<RoomRecord[]> {
    const [rooms, buildings] = await Promise.all([
      this.salas.find().lean().exec(),
      this.edificios.findAll(),
    ]);
    const buildingsById = new Map(buildings.map((item) => [item._id, item]));

    return rooms.map((room) => {
      const building = buildingsById.get(room._id_edificio);
      return {
        id: String(room._id),
        numero: String(room.num_sala),
        piso: room.piso,
        edificio: building?.nombre ?? 'Edificio sin informar',
        direccion: building?.direccion ?? '',
      };
    });
  }

  async findById(id: number): Promise<RoomRecord | null> {
    const room = await this.salas.findOne({ _id: id }).lean().exec();
    if (!room) return null;
    const building = await this.edificios.findById(room._id_edificio);

    return {
      id: String(room._id),
      numero: String(room.num_sala),
      piso: room.piso,
      edificio: building?.nombre ?? 'Edificio sin informar',
      direccion: building?.direccion ?? '',
    };
  }

  async create(data: RoomInput): Promise<RoomRecord> {
    const input = this.validate(data);
    const buildingId = await this.edificios.findOrCreate(
      input.edificio,
      input.direccion,
    );
    await this.ensureAvailable(input, buildingId);

    const lastRoom = await this.salas
      .findOne()
      .sort({ _id: -1 })
      .select({ _id: 1 })
      .lean()
      .exec();
    const id = await this.counterService.nextId('Sala', Number(lastRoom?._id ?? 0));
    await this.salas.create({
      _id: id,
      _id_edificio: buildingId,
      num_sala: Number(input.numero),
      piso: input.piso,
    });

    const created = await this.findById(id);
    if (!created) throw new NotFoundException('No se pudo recuperar la sala creada.');
    return created;
  }

  async update(id: string, data: Partial<RoomInput>): Promise<RoomRecord> {
    const roomId = this.parseId(id);
    const existing = await this.salas.findOne({ _id: roomId }).exec();
    if (!existing) throw new NotFoundException('No se encontró la sala.');

    const current = await this.findById(roomId);
    if (!current) throw new NotFoundException('No se encontró la sala.');
    const input = this.validate(mergePatch(current, data));
    const buildingChanged =
      input.edificio !== current.edificio ||
      input.direccion !== current.direccion;
    const buildingId = buildingChanged
      ? await this.edificios.findOrCreate(input.edificio, input.direccion)
      : existing._id_edificio;
    await this.ensureAvailable(input, buildingId, roomId);
    await this.salas.updateOne(
      { _id: roomId },
      {
        $set: {
          _id_edificio: buildingId,
          num_sala: Number(input.numero),
          piso: input.piso,
        },
      },
    );

    const updated = await this.findById(roomId);
    if (!updated) throw new NotFoundException('No se pudo recuperar la sala actualizada.');
    return updated;
  }

  async delete(id: string): Promise<{ deleted: true }> {
    const roomId = this.parseId(id);
    const existing = await this.salas.findOne({ _id: roomId }).exec();
    if (!existing) throw new NotFoundException('No se encontró la sala.');
    if (await this.horarios.hasSchedulesForRoom(roomId)) {
      throw new ConflictException('No se puede eliminar una sala con clases asignadas.');
    }

    await this.salas.deleteOne({ _id: roomId });
    return { deleted: true };
  }

  private async ensureAvailable(
    input: RoomInput,
    buildingId: number,
    excludedRoomId?: number,
  ): Promise<void> {
    const duplicate = await this.salas
      .findOne({
        _id_edificio: buildingId,
        num_sala: Number(input.numero),
        piso: input.piso,
        ...(excludedRoomId === undefined ? {} : { _id: { $ne: excludedRoomId } }),
      })
      .exec();

    if (duplicate) {
      throw new ConflictException(
        'Ya existe una sala con ese número en ese piso y edificio.',
      );
    }
  }

  private validate(data: RoomInput): RoomInput {
    const input = {
      numero: String(data?.numero ?? '').trim(),
      piso: Number(data?.piso),
      edificio: String(data?.edificio ?? '').trim(),
      direccion: String(data?.direccion ?? '').trim(),
    };
    const numero = Number(input.numero);

    if (!Number.isInteger(numero) || numero < 1) {
      throw new BadRequestException('El número de sala debe ser un entero positivo.');
    }
    if (!Number.isInteger(input.piso) || input.piso < 0 || input.piso > 30) {
      throw new BadRequestException('El piso debe ser un número entre 0 y 30.');
    }
    if (
      !input.edificio ||
      input.edificio.length > 100 ||
      !input.direccion ||
      input.direccion.length > 120
    ) {
      throw new BadRequestException('Edificio y dirección son obligatorios.');
    }

    return input;
  }

  private parseId(value: string): number {
    const id = Number(value);
    if (!Number.isSafeInteger(id) || id < 1) {
      throw new BadRequestException('La sala no tiene un identificador válido.');
    }
    return id;
  }
}