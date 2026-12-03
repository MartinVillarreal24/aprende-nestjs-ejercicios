import { Controller, Get, Module } from '@nestjs/common';

@Controller('libros')
export class LibrosController {
  @Get()
  listar(): string[] {
    return ['Rayuela', 'Pedro Páramo'];
  }
}

@Controller('salud')
export class SaludController {
  @Get()
  estado(): { ok: boolean } {
    return { ok: true };
  }
}

@Module({
  controllers: [LibrosController, SaludController],
})
export class AppModule {}
