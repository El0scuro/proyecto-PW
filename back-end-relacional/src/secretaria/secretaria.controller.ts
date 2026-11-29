import { Body, Controller, Get, Post } from '@nestjs/common';
import { SecretariaDto } from './dto/secretaria.dto.js';
import { SecretariaService } from './secretaria.service.js';

@Controller('secretarias')
export class SecretariaController {
  constructor(private readonly secretariaService: SecretariaService) {}

  @Get()
  findAll() {
    return this.secretariaService.findAll();
  }

  @Post()
  create(@Body() data: SecretariaDto) {
    return this.secretariaService.create(data);
  }
}
