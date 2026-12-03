import { Controller, Get, Module, Post, UseGuards } from '@nestjs/common';
import { Permisos, PermisosGuard } from './permisos.guard.js';

@Controller('documentos')
@UseGuards(PermisosGuard)
@Permisos(['leer'])
class DocumentosController {
  @Get()
  listar() {
    return ['informe.pdf'];
  }

  @Post()
  @Permisos(['escribir'])
  crear() {
    return { creado: true };
  }
}

@Module({ controllers: [DocumentosController] })
export class AppModule {}
