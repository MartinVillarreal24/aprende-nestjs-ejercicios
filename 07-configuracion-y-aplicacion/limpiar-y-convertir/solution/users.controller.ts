import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CreateUserDto } from './create-user.dto.js';

@Controller('users')
export class UsersController {
  @Post()
  create(@Body() dto: CreateUserDto) {
    return { guardado: dto, esInstancia: dto instanceof CreateUserDto };
  }

  @Get(':id')
  findOne(@Param('id') id: number) {
    return { id, tipo: typeof id };
  }
}
