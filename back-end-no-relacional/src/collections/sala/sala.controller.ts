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
import { AdminGuard } from '../auth/auth.guard.js';
import { SalaService } from './sala.service.js';
import type { RoomInput } from './sala.service.js';
import { PatchSalaDto } from './dto/patch-sala.dto.js';

@Controller()
export class SalaController {
  constructor(private readonly salaService: SalaService) {}

  @Get(['sala', 'salas'])
  findAll() {
    return this.salaService.findAll();
  }

  @Post('sala')
  @UseGuards(AdminGuard)
  create(@Body() data: RoomInput) {
    return this.salaService.create(data);
  }

  @Put('sala/:id')
  @UseGuards(AdminGuard)
  update(@Param('id') id: string, @Body() data: RoomInput) {
    return this.salaService.update(id, data);
  }

  @Patch(['salas/:id', 'sala/:id'])
  @UseGuards(AdminGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  patch(@Param('id') id: string, @Body() data: PatchSalaDto) {
    return this.salaService.update(id, data);
  }

  @Delete('sala/:id')
  @UseGuards(AdminGuard)
  delete(@Param('id') id: string) {
    return this.salaService.delete(id);
  }
}
