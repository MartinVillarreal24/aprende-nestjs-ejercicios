import { Controller, Get, Module } from '@nestjs/common';

@Controller('avisos')
export class AvisosController {
  @Get()
  listar(): string[] {
    return ['Hay reunión a las 10'];
  }
}

@Controller('horario')
export class HorarioController {
  @Get()
  hoy(): string {
    return 'Hoy abrimos de 9 a 18';
  }
}

// Exercise: Nest only serves the controllers listed in `controllers`.
@Module({
  controllers: [AvisosController],
})
export class AppModule {}
