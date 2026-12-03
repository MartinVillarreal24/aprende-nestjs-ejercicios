import { Controller, Get, SerializeOptions } from '@nestjs/common';
import { userResponseSchema } from './user-response.schema.js';

const filas = [
  { id: 1, nombre: 'ana', password: 'secreta123', notaInterna: 'cliente VIP' },
  { id: 2, nombre: 'luis', password: 'otra-clave', notaInterna: 'moroso' },
];

@Controller('users')
export class UsersController {
  @Get()
  @SerializeOptions({ schema: userResponseSchema })
  findAll() {
    return filas;
  }

  @Get('uno')
  @SerializeOptions({ schema: userResponseSchema })
  findOne() {
    return filas[0];
  }
}
