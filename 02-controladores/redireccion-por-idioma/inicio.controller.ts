import { Controller, Get } from '@nestjs/common';

@Controller()
export class InicioController {
  // Exercise: GET /inicio redirects to /es with the default redirect status (302).
  // With ?idioma=en it redirects to /en, and with ?idioma=pt to /pt with status 301.
  // Any other value of `idioma` keeps the default redirect to /es.
  @Get('inicio')
  inicio(): string {
    return 'Sin redirección todavía';
  }
}
