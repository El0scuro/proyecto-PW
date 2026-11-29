import { Module } from '@nestjs/common';
import { SalaModule } from '../sala/sala.module.js';
import { SeccionModule } from '../seccion/seccion.module.js';
import { ReporteController } from './reporte.controller.js';
import { ReporteService } from './reporte.service.js';

@Module({
  imports: [SalaModule, SeccionModule],
  controllers: [ReporteController],
  providers: [ReporteService],
})
export class ReporteModule {}
