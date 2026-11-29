import type { Model } from 'mongoose';
import { describe, expect, it, vi } from 'vitest';
import { CounterService } from '../../database/counter.service.js';
import { AsignaturaService } from '../asignatura/asignatura.service.js';
import { HorarioService } from '../horario/horario.service.js';
import { SalaService } from '../sala/sala.service.js';
import { Seccion } from './seccion.schema.js';
import { SeccionService } from './seccion.service.js';

describe('SeccionService partial updates', () => {
  it('keeps unchanged class fields when only the start time is patched', async () => {
    const currentClass = {
      id: '5:7',
      codigo: 'INF101',
      asignatura: 'Introduccion',
      seccion: 1,
      profesor: 'Profesora',
      dia: 'Lunes',
      inicio: '08:00',
      fin: '09:30',
      sede: 'Valparaiso',
      salaId: '11',
      sala: null,
    };
    const updatedClass = { ...currentClass, inicio: '08:30' };
    const section = { _id: 5, _id_horarios: [7] };
    const findOne = vi.fn().mockReturnValue({
      exec: vi.fn().mockResolvedValue(section),
    });
    const updateOne = vi.fn().mockResolvedValue({ matchedCount: 1 });
    const scheduleUpdate = vi.fn().mockResolvedValue(undefined);
    const subjectFindOrCreate = vi.fn().mockResolvedValue(2);
    const secciones = {
      findOne,
      updateOne,
    } as unknown as Model<Seccion>;
    const horarios = {
      findById: vi.fn().mockResolvedValue({ _id: 7 }),
      ensureNoConflict: vi.fn().mockResolvedValue(undefined),
      update: scheduleUpdate,
    } as unknown as HorarioService;
    const salas = {
      findById: vi.fn().mockResolvedValue({ id: '11' }),
    } as unknown as SalaService;
    const asignaturas = {
      findOrCreate: subjectFindOrCreate,
    } as unknown as AsignaturaService;
    const service = new SeccionService(
      secciones,
      {} as unknown as CounterService,
      asignaturas,
      horarios,
      salas,
    );
    vi.spyOn(service, 'findAll')
      .mockResolvedValueOnce([currentClass])
      .mockResolvedValueOnce([updatedClass]);

    const patch = {
      codigo: undefined,
      asignatura: undefined,
      seccion: undefined,
      profesor: undefined,
      dia: undefined,
      inicio: '08:30',
      fin: undefined,
      sede: undefined,
      salaId: undefined,
    };
    const result = await service.update('5:7', patch);

    expect(result).toEqual(updatedClass);
    expect(subjectFindOrCreate).toHaveBeenCalledWith('INF101', 'Introduccion');
    expect(updateOne).toHaveBeenCalledWith(
      { _id: 5 },
      {
        $set: {
          _id_asignatura: 2,
          num_seccion: 1,
          sede: 'Valparaiso',
          nombre_profesor: 'Profesora',
        },
      },
    );
    expect(scheduleUpdate).toHaveBeenCalledWith(7, {
      _id_sala: 11,
      dia: 'Lunes',
      inicio: '08:30',
      final: '09:30',
    });
  });
});
