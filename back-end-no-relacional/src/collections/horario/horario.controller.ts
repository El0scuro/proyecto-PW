import { Controller, Get } from '@nestjs/common';
import { HorarioService } from './horario.service.js';

@Controller('horario')
export class HorarioController {
  constructor(private readonly horarioService: HorarioService) {}

  @Get()
  findAll() {
    return this.horarioService.findAll();
  }
}