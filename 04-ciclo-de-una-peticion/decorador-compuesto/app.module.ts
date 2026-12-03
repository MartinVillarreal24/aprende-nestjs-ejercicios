import { Controller, Get, Module } from '@nestjs/common';
import { Eliminar } from './eliminar.decorator.js';

@Controller('fotos')
class FotosController {
  @Get()
  listar() {
    return ['a.png'];
  }

  @Eliminar(':nombre')
  borrar() {
    return;
  }
}

@Module({ controllers: [FotosController] })
export class AppModule {}
