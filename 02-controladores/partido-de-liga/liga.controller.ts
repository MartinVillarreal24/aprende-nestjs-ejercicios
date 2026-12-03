import { Controller, Get } from '@nestjs/common';

@Controller('equipos')
export class LigaController {
  // Exercise 1: GET /equipos/:equipo responds with { equipo } using the route parameter.
  @Get(':equipo')
  equipo(): { equipo: string } {
    return { equipo: '' };
  }

  // Exercise 2: GET /equipos/:equipo/jugadores/:numero responds with { equipo, numero },
  // where numero is a number (route parameters always arrive as strings).
  @Get(':equipo/jugadores/:numero')
  jugador(): { equipo: string; numero: number } {
    return { equipo: '', numero: 0 };
  }
}
