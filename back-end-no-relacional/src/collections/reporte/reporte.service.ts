import { Injectable } from '@nestjs/common';
import { SalaService } from '../sala/sala.service.js';
import { SeccionService } from '../seccion/seccion.service.js';

function minutesBetween(start: string, end: string): number {
  const [startHour, startMinute] = start.split(':').map(Number);
  const [endHour, endMinute] = end.split(':').map(Number);
  return endHour * 60 + endMinute - (startHour * 60 + startMinute);
}

@Injectable()
export class ReporteService {
  constructor(
    private readonly secciones: SeccionService,
    private readonly salas: SalaService,
  ) {}

  async findAll() {
    const [classes, rooms] = await Promise.all([
      this.secciones.findAll(),
      this.salas.findAll(),
    ]);
    const classesByRoom = new Map<string, { clases: number; minutos: number }>();

    for (const item of classes) {
      const current = classesByRoom.get(item.salaId) ?? {
        clases: 0,
        minutos: 0,
      };
      current.clases += 1;
      current.minutos += minutesBetween(item.inicio, item.fin);
      classesByRoom.set(item.salaId, current);
    }

    return rooms.map((room) => ({
      edificio: room.edificio,
      numero: room.numero,
      piso: room.piso,
      clases: classesByRoom.get(room.id)?.clases ?? 0,
      minutos: classesByRoom.get(room.id)?.minutos ?? 0,
    }));
  }
}
