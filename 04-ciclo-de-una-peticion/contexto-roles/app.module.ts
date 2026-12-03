import { Controller, Delete, Get, Module, UseGuards } from '@nestjs/common';
import { Roles, RolesGuard } from './roles.guard.js';

@Controller('tareas')
@UseGuards(RolesGuard)
@Roles(['editor', 'admin'])
class TareasController {
  @Get()
  listar() {
    return ['Aprender metadatos'];
  }

  @Delete()
  @Roles(['admin'])
  borrar() {
    return { borradas: true };
  }
}

@Controller('abierto')
@UseGuards(RolesGuard)
class AbiertoController {
  @Get()
  ver() {
    return 'sin restricciones';
  }
}

@Module({ controllers: [TareasController, AbiertoController] })
export class AppModule {}
