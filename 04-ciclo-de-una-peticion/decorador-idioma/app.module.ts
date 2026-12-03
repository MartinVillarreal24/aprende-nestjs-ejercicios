import { Controller, Get, Module } from '@nestjs/common';
import { Idioma } from './idioma.decorator.js';

@Controller('saludo')
class SaludoController {
  @Get()
  saludar(@Idioma() idioma: string) {
    return { idioma };
  }
}

@Module({ controllers: [SaludoController] })
export class AppModule {}
