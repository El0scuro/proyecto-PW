import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Administrador } from '../administrador/administrador.entity.js';
import { Estudiante } from '../estudiante/estudiante.entity.js';
import { Secretaria } from '../secretaria/secretaria.entity.js';
import {
  createAccessToken,
  hashPassword,
  verifyPassword,
} from './auth.crypto.js';

type Role = 'estudiante' | 'secretaria' | 'administrador';

interface LoginInput {
  correo: string;
  contrasena: string;
  rol: Role;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Estudiante, 'estudiante')
    private readonly estudiantes: Repository<Estudiante>,
    @InjectRepository(Secretaria, 'secretaria')
    private readonly secretarias: Repository<Secretaria>,
    @InjectRepository(Administrador, 'administrador')
    private readonly administradores: Repository<Administrador>,
  ) {}

  async login(data: LoginInput) {
    if (data.rol === 'estudiante') {
      const student = await this.estudiantes.findOneBy({
        Correo: data.correo,
      });
      if (student && verifyPassword(data.contrasena, student.Contrasena)) {
        await this.upgradeStudentPassword(student, data.contrasena);
        return this.createSession(
          student.Correo,
          student.Nombre,
          'estudiante',
          { generacion: student.Generacion },
        );
      }
    } else if (data.rol === 'secretaria') {
      const secretary = await this.secretarias.findOneBy({
        Correo: data.correo,
      });
      if (secretary && verifyPassword(data.contrasena, secretary.Contrasena)) {
        await this.upgradeSecretaryPassword(secretary, data.contrasena);
        return this.createSession(
          secretary.Correo,
          secretary.Nombre || 'Secretaría',
          'secretaria',
          { sede: secretary.Sede },
        );
      }
    } else if (data.rol === 'administrador') {
      const administrator = await this.administradores.findOneBy({
        Correo: data.correo,
      });
      if (
        administrator &&
        verifyPassword(data.contrasena, administrator.Contrasena)
      ) {
        await this.upgradeAdministratorPassword(
          administrator,
          data.contrasena,
        );
        return this.createSession(
          administrator.Correo,
          administrator.Nombre || 'Administrador',
          'administrador',
          { sede: administrator.Sede },
        );
      }
    }

    throw new UnauthorizedException('Correo o contraseña incorrectos.');
  }

  async registerStudent(data: {
    nombre: string;
    correo: string;
    contrasena: string;
    generacion: number;
  }): Promise<void> {
    await this.estudiantes.save(
      this.estudiantes.create({
        Correo: data.correo,
        Nombre: data.nombre,
        Contrasena: hashPassword(data.contrasena),
        Generacion: data.generacion,
      }),
    );
  }

  async recoverPassword(_data: { correo: string }) {
    return {
      message:
        'La recuperación automática aún no está habilitada. Contacta a Administración para restablecer tu contraseña.',
    };
  }

  private createSession(
    correo: string,
    nombre: string,
    rol: Role,
    profile: { generacion: number | null } | { sede: string },
  ) {
    const tokenProfile =
      'generacion' in profile
        ? { rol, generacion: profile.generacion }
        : { rol, sede: profile.sede };
    const accessToken = createAccessToken({
      sub: correo,
      correo,
      nombre,
      ...tokenProfile,
    });

    if ('generacion' in profile) {
      return {
        nombre,
        correo,
        rol,
        generacion: profile.generacion,
        accessToken,
      };
    }

    return {
      nombre,
      correo,
      sede: profile.sede,
      accessToken,
    };
  }

  private async upgradeStudentPassword(
    student: Estudiante,
    password: string,
  ): Promise<void> {
    if (!student.Contrasena.startsWith('scrypt$')) {
      student.Contrasena = hashPassword(password);
      await this.estudiantes.save(student);
    }
  }

  private async upgradeSecretaryPassword(
    secretary: Secretaria,
    password: string,
  ): Promise<void> {
    if (!secretary.Contrasena.startsWith('scrypt$')) {
      secretary.Contrasena = hashPassword(password);
      await this.secretarias.save(secretary);
    }
  }

  private async upgradeAdministratorPassword(
    administrator: Administrador,
    password: string,
  ): Promise<void> {
    if (!administrator.Contrasena.startsWith('scrypt$')) {
      administrator.Contrasena = hashPassword(password);
      await this.administradores.save(administrator);
    }
  }
}
