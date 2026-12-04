import { Controller, Get, Query } from '@nestjs/common';

// Exercise: `GET /` renders the `inicio` template (views/inicio.hbs) with the variables
// `nombre` (the `nombre` query parameter, 'visitante' by default) and `pendientes`
// (the list ['pagar luz', 'llamar a Ana']). Do not build the HTML by hand.
@Controller()
export class PaginaController {
  @Get()
  inicio(@Query('nombre') nombre = 'visitante'): string {
    return `Hola, ${nombre}`;
  }
}
