import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  raiz(): string {
    return 'Servidor en marcha';
  }

  // Exercise: add a route GET /estado that responds with the JSON { "ok": true }
}
