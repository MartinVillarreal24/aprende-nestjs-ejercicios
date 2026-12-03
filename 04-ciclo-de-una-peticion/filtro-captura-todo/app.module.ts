import { BadRequestException, Controller, Get, Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { TodoFilter } from './todo.filter.js';

@Controller('demo')
class DemoController {
  @Get('mala')
  mala() {
    throw new BadRequestException('Falta un dato');
  }

  @Get('rota')
  rota() {
    throw new Error('contraseña de la base: 1234');
  }
}

@Module({
  controllers: [DemoController],
  providers: [{ provide: APP_FILTER, useClass: TodoFilter }],
})
export class AppModule {}
