import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CounterModule } from '../../database/counter.module.js';
import { StaffGuard } from '../auth/staff.guard.js';
import { AsignaturaModule } from '../asignatura/asignatura.module.js';
import { HorarioModule } from '../horario/horario.module.js';
import { SalaModule } from '../sala/sala.module.js';
import { SeccionController } from './seccion.controller.js';
import { Seccion, SeccionSchema } from './seccion.schema.js';
import { SeccionService } from './seccion.service.js';

@Module({
  imports: [
    CounterModule,
    AsignaturaModule,
    HorarioModule,
    SalaModule,
    MongooseModule.forFeature([{ name: Seccion.name, schema: SeccionSchema }]),
  ],
  controllers: [SeccionController],
  providers: [SeccionService, StaffGuard],
  exports: [SeccionService, MongooseModule],
})
export class SeccionModule {}
