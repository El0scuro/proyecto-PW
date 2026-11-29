import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CounterModule } from '../../database/counter.module.js';
import { AsignaturaController } from './asignatura.controller.js';
import { Asignatura, AsignaturaSchema } from './asignatura.schema.js';
import { AsignaturaService } from './asignatura.service.js';

@Module({
  imports: [
    CounterModule,
    MongooseModule.forFeature([
      { name: Asignatura.name, schema: AsignaturaSchema },
    ]),
  ],
  controllers: [AsignaturaController],
  providers: [AsignaturaService],
  exports: [AsignaturaService, MongooseModule],
})
export class AsignaturaModule {}