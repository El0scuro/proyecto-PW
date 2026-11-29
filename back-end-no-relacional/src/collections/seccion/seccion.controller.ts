import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { StaffGuard } from '../auth/staff.guard.js';
import { SeccionService } from './seccion.service.js';
import type { ClassInput } from './seccion.service.js';
import { PatchClaseDto } from './dto/patch-clase.dto.js';

@Controller()
export class SeccionController {
  constructor(private readonly seccionService: SeccionService) {}

  @Get(['seccion', 'clases'])
  findAll() {
    return this.seccionService.findAll();
  }

  @Post('seccion')
  @UseGuards(StaffGuard)
  create(@Body() data: ClassInput) {
    return this.seccionService.create(data);
  }

  @Put('seccion/:id')
  @UseGuards(StaffGuard)
  update(@Param('id') id: string, @Body() data: ClassInput) {
    return this.seccionService.update(id, data);
  }

  @Patch(['clases/:id', 'seccion/:id'])
  @UseGuards(StaffGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  patch(@Param('id') id: string, @Body() data: PatchClaseDto) {
    return this.seccionService.update(id, data);
  }

  @Delete('seccion/:id')
  @UseGuards(StaffGuard)
  delete(@Param('id') id: string) {
    return this.seccionService.delete(id);
  }
}
