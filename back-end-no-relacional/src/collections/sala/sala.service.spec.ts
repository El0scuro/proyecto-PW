import type { Model } from 'mongoose';
import { describe, expect, it, vi } from 'vitest';
import { CounterService } from '../../database/counter.service.js';
import { EdificioService } from '../edificio/edificio.service.js';
import { HorarioService } from '../horario/horario.service.js';
import { Sala } from './sala.schema.js';
import { SalaService } from './sala.service.js';

describe('SalaService partial updates', () => {
  it('keeps unchanged room fields when only the floor is patched', async () => {
    const storedRoom = {
      _id: 11,
      _id_edificio: 3,
      num_sala: 10,
      piso: 1,
    };
    const currentRoom = {
      id: '11',
      numero: '10',
      piso: 1,
      edificio: 'Edificio A',
      direccion: 'Calle A',
    };
    const updatedRoom = { ...currentRoom, piso: 2 };
    const findOne = vi
      .fn()
      .mockReturnValueOnce({ exec: vi.fn().mockResolvedValue(storedRoom) })
      .mockReturnValueOnce({ exec: vi.fn().mockResolvedValue(null) });
    const updateOne = vi.fn().mockResolvedValue({ matchedCount: 1 });
    const salas = { findOne, updateOne } as unknown as Model<Sala>;
    const findOrCreate = vi.fn();
    const edificios = { findOrCreate } as unknown as EdificioService;
    const service = new SalaService(
      salas,
      edificios,
      {} as unknown as HorarioService,
      {} as unknown as CounterService,
    );
    vi.spyOn(service, 'findById')
      .mockResolvedValueOnce(currentRoom)
      .mockResolvedValueOnce(updatedRoom);

    const patch = {
      numero: undefined,
      piso: 2,
      edificio: undefined,
      direccion: undefined,
    };
    const result = await service.update('11', patch);

    expect(result).toEqual(updatedRoom);
    expect(findOrCreate).not.toHaveBeenCalled();
    expect(updateOne).toHaveBeenCalledWith(
      { _id: 11 },
      {
        $set: {
          _id_edificio: 3,
          num_sala: 10,
          piso: 2,
        },
      },
    );
  });
});
