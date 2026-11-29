import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CounterModule } from '../../database/counter.module.js';
import { AdminGuard } from '../auth/auth.guard.js';
import { EdificioModule } from '../edificio/edificio.module.js';
import { HorarioModule } from '../horario/horario.module.js';
import { SalaController } from './sala.controller.js';
import { Sala, SalaSchema } from './sala.schema.js';
import { SalaService } from './sala.service.js';

@Module({
  imports: [
    CounterModule,
    EdificioModule,
    HorarioModule,
    MongooseModule.forFeature([{ name: Sala.name, schema: SalaSchema }]),
  ],
  controllers: [SalaController],
  providers: [SalaService, AdminGuard],
  exports: [SalaService, MongooseModule],
})
export class SalaModule {}
