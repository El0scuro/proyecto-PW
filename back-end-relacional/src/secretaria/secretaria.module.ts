import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Administrador } from '../administrador/administrador.entity.js';
import { Estudiante } from '../estudiante/estudiante.entity.js';
import { SecretariaController } from './secretaria.controller.js';
import { Secretaria } from './secretaria.entity.js';
import { SecretariaService } from './secretaria.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Secretaria], 'secretaria'),
    TypeOrmModule.forFeature([Estudiante], 'estudiante'),
    TypeOrmModule.forFeature([Administrador], 'administrador'),
  ],
  controllers: [SecretariaController],
  providers: [SecretariaService],
  exports: [SecretariaService],
})
export class SecretariaModule {}
