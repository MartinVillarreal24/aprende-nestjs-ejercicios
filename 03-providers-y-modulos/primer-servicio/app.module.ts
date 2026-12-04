import { Body, Controller, Get, Module, Param, Post } from '@nestjs/common';
import { TareasService } from './tareas.service.js';

@Controller('tareas')
class TareasController {
  constructor(private readonly tareasService: TareasService) {}

  @Get()
  listar() {
    return this.tareasService.listar();
  }

  @Post()
  agregar(@Body() cuerpo: { titulo: string }) {
    return this.tareasService.agregar(cuerpo.titulo);
  }

  @Post(':id/completar')
  completar(@Param('id') id: string) {
    return this.tareasService.completar(Number(id));
  }
}

@Module({
  controllers: [TareasController],
  providers: [TareasService],
})
export class AppModule {}
