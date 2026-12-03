import { Controller, Get, Param } from '@nestjs/common';

const HERRAMIENTAS = ['martillo', 'sierra', 'taladro'];

@Controller('herramientas')
export class HerramientasController {
  // Exercise: GET /herramientas/:nombre responds with { nombre } when the tool exists.
  // When it does not, answer 404 with the message "No tenemos la herramienta <nombre>"
  // by throwing a NotFoundException.
  @Get(':nombre')
  una(@Param('nombre') nombre: string): { nombre: string } {
    return { nombre };
  }
}
