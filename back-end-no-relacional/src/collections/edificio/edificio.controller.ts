import { Body, Controller, Get, Post } from '@nestjs/common';
import { EdificioService } from './edificio.service.js';

@Controller('edificio')
export class EdificioController {
  constructor(private readonly edificioService: EdificioService) {}

  @Get()
  findAll() {
    return this.edificioService.findAll();
  }

  @Post()
  create(@Body() data: { nombre: string; direccion: string }) {
    return this.edificioService.create(data);
  }
}