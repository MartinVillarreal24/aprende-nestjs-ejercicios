import { Controller, Get } from '@nestjs/common';

@Controller('huella')
export class HuellaController {
  // Exercise: respond with { metodo, ruta, agente, idioma }:
  // the HTTP method and the path of the request (use the request object),
  // and the values of the User-Agent and Accept-Language headers.
  @Get()
  huella(): { metodo: string; ruta: string; agente: string; idioma: string } {
    return { metodo: '', ruta: '', agente: '', idioma: '' };
  }
}
