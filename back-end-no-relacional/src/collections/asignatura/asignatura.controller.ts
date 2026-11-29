import { Controller, Get } from '@nestjs/common';
import { AsignaturaService } from './asignatura.service.js';

@Controller('asignatura')
export class AsignaturaController {
  constructor(private readonly asignaturaService: AsignaturaService) {}

  @Get()
  findAll() {
    return this.asignaturaService.findAll();
  }
}