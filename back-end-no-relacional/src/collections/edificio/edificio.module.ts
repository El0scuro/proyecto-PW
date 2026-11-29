import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CounterModule } from '../../database/counter.module.js';
import { EdificioController } from './edificio.controller.js';
import { Edificio, EdificioSchema } from './edificio.schema.js';
import { EdificioService } from './edificio.service.js';

@Module({
  imports: [
    CounterModule,
    MongooseModule.forFeature([{ name: Edificio.name, schema: EdificioSchema }]),
  ],
  controllers: [EdificioController],
  providers: [EdificioService],
  exports: [EdificioService, MongooseModule],
})
export class EdificioModule {}