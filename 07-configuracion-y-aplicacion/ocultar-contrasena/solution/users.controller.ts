import { Controller, Get } from '@nestjs/common';
import { UserEntity } from './user.entity.js';

const filas = [
  { id: 1, nombre: 'Ana', password: 'secreta123', notaInterna: 'cliente VIP' },
  { id: 2, nombre: 'Luis', password: 'otra-clave', notaInterna: 'moroso' },
];

@Controller('users')
export class UsersController {
  @Get(':id')
  findOne(): UserEntity {
    return new UserEntity(filas[0]);
  }

  @Get()
  findAll(): UserEntity[] {
    return filas.map((fila) => new UserEntity(fila));
  }
}
