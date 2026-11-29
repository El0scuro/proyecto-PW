import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Estudiante } from './estudiante.entity.js';

@Injectable()
export class EstudianteService {
  constructor(
    @InjectRepository(Estudiante, 'estudiante')
    private readonly estudiantes: Repository<Estudiante>,
  ) {}

  findAll(): Promise<Partial<Estudiante>[]> {
    return this.estudiantes.find({
      select: { Correo: true, Nombre: true, Generacion: true },
    });
  }
}