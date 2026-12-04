import { Controller, Get, Query, Render } from '@nestjs/common';

// Exercise: `GET /` renders the `inicio` template (views/inicio.hbs) with the variables
// `nombre` (the `nombre` query parameter, 'visitante' by default) and `pendientes`
// (the list ['pagar luz', 'llamar a Ana']). Do not build the HTML by hand.
@Controller()
export class PaginaController {
  @Get()
  @Render('inicio')
  inicio(@Query('nombre') nombre = 'visitante'): { nombre: string; pendientes: string[] } {
    return { nombre, pendientes: ['pagar luz', 'llamar a Ana'] };
  }
}
