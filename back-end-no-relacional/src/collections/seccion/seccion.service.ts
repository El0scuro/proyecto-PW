import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { mergePatch } from '../../common/merge-patch.js';
import { CounterService } from '../../database/counter.service.js';
import { AsignaturaService } from '../asignatura/asignatura.service.js';
import { HorarioService } from '../horario/horario.service.js';
import { SalaService } from '../sala/sala.service.js';
import type { RoomRecord } from '../sala/sala.service.js';
import { Seccion } from './seccion.schema.js';

export interface ClassInput {
  codigo: string;
  asignatura: string;
  seccion: number;
  profesor: string;
  dia: string;
  inicio: string;
  fin: string;
  sede: string;
  salaId: string;
}

export interface ClassRecord extends ClassInput {
  id: string;
  sala: RoomRecord | null;
}

@Injectable()
export class SeccionService {
  constructor(
    @InjectModel(Seccion.name)
    private readonly secciones: Model<Seccion>,
    private readonly counterService: CounterService,
    private readonly asignaturas: AsignaturaService,
    private readonly horarios: HorarioService,
    private readonly salas: SalaService,
  ) {}

  async findAll(): Promise<ClassRecord[]> {
    const [sections, subjects, schedules, rooms] = await Promise.all([
      this.secciones.find().lean().exec(),
      this.asignaturas.findAll(),
      this.horarios.findAll(),
      this.salas.findAll(),
    ]);
    const subjectsById = new Map(subjects.map((item) => [item._id, item]));
    const schedulesById = new Map(schedules.map((item) => [item._id, item]));
    const roomsById = new Map(rooms.map((item) => [Number(item.id), item]));
    const classes: ClassRecord[] = [];

    for (const section of sections) {
      const subject = subjectsById.get(section._id_asignatura);
      if (!subject) continue;

      for (const scheduleId of section._id_horarios ?? []) {
        const schedule = schedulesById.get(scheduleId);
        if (!schedule) continue;

        const room = roomsById.get(schedule._id_sala);
        classes.push({
          id: `${section._id}:${schedule._id}`,
          codigo: subject.codigo ?? String(subject._id),
          asignatura: subject.nombre,
          seccion: section.num_seccion,
          profesor: section.nombre_profesor,
          dia: schedule.dia,
          inicio: schedule.inicio,
          fin: schedule.final,
          sede: section.sede,
          salaId: String(schedule._id_sala),
          sala: room ?? null,
        });
      }
    }

    return classes;
  }

  async create(data: ClassInput): Promise<ClassRecord> {
    const input = this.validate(data);
    const roomId = this.parseId(input.salaId, 'Sala');
    if (!(await this.salas.findById(roomId))) {
      throw new NotFoundException('La sala seleccionada no existe.');
    }
    await this.horarios.ensureNoConflict(
      roomId,
      input.dia,
      input.inicio,
      input.fin,
    );

    const subjectId = await this.asignaturas.findOrCreate(
      input.codigo,
      input.asignatura,
    );
    const scheduleId = await this.horarios.create({
      _id_sala: roomId,
      dia: input.dia,
      inicio: input.inicio,
      final: input.fin,
    });
    const lastSection = await this.secciones
      .findOne()
      .sort({ _id: -1 })
      .select({ _id: 1 })
      .lean()
      .exec();
    const sectionId = await this.counterService.nextId(
      'Seccion',
      Number(lastSection?._id ?? 0),
    );

    try {
      await this.secciones.create({
        _id: sectionId,
        _id_asignatura: subjectId,
        num_seccion: input.seccion,
        sede: input.sede,
        _id_horarios: [scheduleId],
        nombre_profesor: input.profesor,
      });
    } catch (error) {
      await this.horarios.delete(scheduleId);
      throw error;
    }

    const created = (await this.findAll()).find(
      (item) => item.id === `${sectionId}:${scheduleId}`,
    );
    if (!created) {
      throw new InternalServerErrorException('No se pudo recuperar la clase creada.');
    }
    return created;
  }

  async update(
    id: string,
    data: Partial<ClassInput>,
  ): Promise<ClassRecord> {
    const { sectionId, scheduleId } = this.parseClassId(id);
    const current = (await this.findAll()).find((item) => item.id === id);
    if (!current) {
      throw new NotFoundException('No se encontró la clase que quieres actualizar.');
    }
    const input = this.validate(mergePatch(current, data));
    const section = await this.secciones.findOne({ _id: sectionId }).exec();
    if (!section || !section._id_horarios.includes(scheduleId)) {
      throw new NotFoundException('No se encontró la clase que quieres actualizar.');
    }
    if (!(await this.horarios.findById(scheduleId))) {
      throw new NotFoundException('No se encontró el horario de la clase.');
    }

    const roomId = this.parseId(input.salaId, 'Sala');
    if (!(await this.salas.findById(roomId))) {
      throw new NotFoundException('La sala seleccionada no existe.');
    }
    await this.horarios.ensureNoConflict(
      roomId,
      input.dia,
      input.inicio,
      input.fin,
      scheduleId,
    );
    const subjectId = await this.asignaturas.findOrCreate(
      input.codigo,
      input.asignatura,
    );

    await this.secciones.updateOne(
      { _id: sectionId },
      {
        $set: {
          _id_asignatura: subjectId,
          num_seccion: input.seccion,
          sede: input.sede,
          nombre_profesor: input.profesor,
        },
      },
    );
    await this.horarios.update(scheduleId, {
      _id_sala: roomId,
      dia: input.dia,
      inicio: input.inicio,
      final: input.fin,
    });

    const updated = (await this.findAll()).find((item) => item.id === id);
    if (!updated) {
      throw new InternalServerErrorException('No se pudo recuperar la clase actualizada.');
    }
    return updated;
  }

  async delete(id: string): Promise<{ deleted: true }> {
    const { sectionId, scheduleId } = this.parseClassId(id);
    const section = await this.secciones.findOne({ _id: sectionId }).exec();
    if (!section || !section._id_horarios.includes(scheduleId)) {
      throw new NotFoundException('No se encontró la clase que quieres eliminar.');
    }

    await this.horarios.delete(scheduleId);
    const remainingSchedules = section._id_horarios.filter(
      (currentId) => currentId !== scheduleId,
    );
    if (remainingSchedules.length) {
      await this.secciones.updateOne(
        { _id: sectionId },
        { $set: { _id_horarios: remainingSchedules } },
      );
    } else {
      await this.secciones.deleteOne({ _id: sectionId });
    }

    return { deleted: true };
  }

  private validate(data: ClassInput): ClassInput {
    const input: ClassInput = {
      codigo: String(data?.codigo ?? '').trim(),
      asignatura: String(data?.asignatura ?? '').trim(),
      seccion: Number(data?.seccion),
      profesor: String(data?.profesor ?? '').trim(),
      dia: String(data?.dia ?? '').trim(),
      inicio: String(data?.inicio ?? ''),
      fin: String(data?.fin ?? ''),
      sede: String(data?.sede ?? '').trim(),
      salaId: String(data?.salaId ?? ''),
    };

    if (
      !input.asignatura ||
      input.asignatura.length > 100 ||
      !input.profesor ||
      input.profesor.length > 100 ||
      !input.dia ||
      input.dia.length > 30 ||
      !input.sede ||
      input.sede.length > 100 ||
      input.codigo.length > 100
    ) {
      throw new BadRequestException('Los datos de la clase no son válidos.');
    }
    if (!Number.isInteger(input.seccion) || input.seccion < 1 || input.seccion > 99) {
      throw new BadRequestException('La sección debe ser un número entre 1 y 99.');
    }
    const validTime = /^([01]\d|2[0-3]):[0-5]\d$/;
    if (
      !validTime.test(input.inicio) ||
      !validTime.test(input.fin) ||
      input.inicio >= input.fin
    ) {
      throw new BadRequestException('El horario de la clase no es válido.');
    }
    this.parseId(input.salaId, 'Sala');
    return input;
  }

  private parseId(value: string, label: string): number {
    const id = Number(value);
    if (!Number.isSafeInteger(id) || id < 1) {
      throw new BadRequestException(`${label} no tiene un identificador válido.`);
    }
    return id;
  }

  private parseClassId(value: string): { sectionId: number; scheduleId: number } {
    const parts = value.split(':');
    if (parts.length !== 2) {
      throw new BadRequestException('El identificador de clase no es válido.');
    }
    return {
      sectionId: this.parseId(parts[0], 'Clase'),
      scheduleId: this.parseId(parts[1], 'Clase'),
    };
  }
}