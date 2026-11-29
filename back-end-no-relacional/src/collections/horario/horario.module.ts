import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CounterModule } from '../../database/counter.module.js';
import { HorarioController } from './horario.controller.js';
import { Horario, HorarioSchema } from './horario.schema.js';
import { HorarioService } from './horario.service.js';

@Module({
  imports: [
    CounterModule,
    MongooseModule.forFeature([{ name: Horario.name, schema: HorarioSchema }]),
  ],
  controllers: [HorarioController],
  providers: [HorarioService],
  exports: [HorarioService, MongooseModule],
})
export class HorarioModule {}