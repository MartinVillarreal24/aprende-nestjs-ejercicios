import { Controller, Get, Module, UseInterceptors } from '@nestjs/common';
import { EnvoltorioInterceptor } from './envoltorio.interceptor.js';

@Controller('libros')
@UseInterceptors(EnvoltorioInterceptor)
class LibrosController {
  @Get()
  listar() {
    return ['El nido', 'Ramas'];
  }

  @Get('titulo')
  titulo() {
    return 'El nido';
  }
}

@Module({ controllers: [LibrosController] })
export class AppModule {}
