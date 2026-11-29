import { Controller, Get } from '@nestjs/common';
import { ReporteService } from './reporte.service.js';

@Controller('reporte')
export class ReporteController {
  constructor(private readonly reporteService: ReporteService) {}

  @Get()
  findAll() {
    return this.reporteService.findAll();
  }
}
