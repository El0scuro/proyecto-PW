import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Administrador } from '../administrador/administrador.entity.js';
import { Estudiante } from '../estudiante/estudiante.entity.js';
import { Secretaria } from '../secretaria/secretaria.entity.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Estudiante], 'estudiante'),
    TypeOrmModule.forFeature([Secretaria], 'secretaria'),
    TypeOrmModule.forFeature([Administrador], 'administrador'),
  ],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
