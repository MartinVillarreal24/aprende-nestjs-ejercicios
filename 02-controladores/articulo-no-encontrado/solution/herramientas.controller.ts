import { Controller, Get, NotFoundException, Param } from '@nestjs/common';

const HERRAMIENTAS = ['martillo', 'sierra', 'taladro'];

@Controller('herramientas')
export class HerramientasController {
  @Get(':nombre')
  una(@Param('nombre') nombre: string): { nombre: string } {
    if (!HERRAMIENTAS.includes(nombre)) {
      throw new NotFoundException(`No tenemos la herramienta ${nombre}`);
    }
    return { nombre };
  }
}
