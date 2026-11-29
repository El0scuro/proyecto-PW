import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Administrador } from './administrador.entity.js';

@Injectable()
export class AdministradorService {
  constructor(
    @InjectRepository(Administrador, 'administrador')
    private readonly administradores: Repository<Administrador>,
  ) {}

  findAll(): Promise<Partial<Administrador>[]> {
    return this.administradores.find({
      select: { Correo: true, Nombre: true, Sede: true },
    });
  }
}
