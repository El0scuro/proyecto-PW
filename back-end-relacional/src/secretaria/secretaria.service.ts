import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Administrador } from '../administrador/administrador.entity.js';
import { Estudiante } from '../estudiante/estudiante.entity.js';
import { Secretaria } from './secretaria.entity.js';
import { hashPassword } from '../auth/auth.crypto.js';

@Injectable()
export class SecretariaService {
  constructor(
    @InjectRepository(Secretaria, 'secretaria')
    private readonly secretarias: Repository<Secretaria>,
    @InjectRepository(Estudiante, 'estudiante')
    private readonly estudiantes: Repository<Estudiante>,
    @InjectRepository(Administrador, 'administrador')
    private readonly administradores: Repository<Administrador>,
  ) {}

  async findAll() {
    const accounts = await this.secretarias.find({
      select: { Correo: true, Nombre: true, Sede: true },
    });
    return accounts.map(({ Correo, Nombre, Sede }) => ({
      correo: Correo,
      nombre: Nombre || 'Secretaría',
      sede: Sede,
      rol: 'secretaria' as const,
    }));
  }

  async create(data: {
    nombre: string;
    correo: string;
    contrasena: string;
    sede: string;
  }) {
    const nombre = typeof data?.nombre === 'string' ? data.nombre.trim() : '';
    const correo =
      typeof data?.correo === 'string' ? data.correo.trim().toLowerCase() : '';
    const contrasena =
      typeof data?.contrasena === 'string' ? data.contrasena : '';
    const sede = typeof data?.sede === 'string' ? data.sede.trim() : '';

    if (!nombre || nombre.length > 80) {
      throw new BadRequestException(
        'El nombre es obligatorio y no debe superar 80 caracteres.',
      );
    }
    if (correo.length > 100 || !/^[^\s@]+@uv\.cl$/i.test(correo)) {
      throw new BadRequestException(
        'Ingresa un correo institucional @uv.cl válido.',
      );
    }
    if (contrasena.length < 6 || contrasena.length > 128) {
      throw new BadRequestException(
        'La contraseña debe tener entre 6 y 128 caracteres.',
      );
    }
    if (!sede || sede.length > 100) {
      throw new BadRequestException(
        'La sede es obligatoria y no debe superar 100 caracteres.',
      );
    }

    const existing = await Promise.all([
      this.secretarias.existsBy({ Correo: correo }),
      this.estudiantes.existsBy({ Correo: correo }),
      this.administradores.existsBy({ Correo: correo }),
    ]);
    if (existing.some(Boolean)) {
      throw new ConflictException('Ya existe una cuenta con ese correo.');
    }

    try {
      await this.secretarias.save(
        this.secretarias.create({
          Correo: correo,
          Nombre: nombre,
          Sede: sede,
          Contrasena: hashPassword(contrasena),
        }),
      );
    } catch (error) {
      if (this.isDuplicateEntryError(error)) {
        throw new ConflictException('Ya existe una cuenta con ese correo.');
      }
      throw error;
    }

    return {
      correo,
      nombre,
      sede,
      rol: 'secretaria' as const,
    };
  }

  private isDuplicateEntryError(error: unknown): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'ER_DUP_ENTRY'
    );
  }
}
