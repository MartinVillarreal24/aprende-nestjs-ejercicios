import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  raiz(): string {
    return 'Servidor en marcha';
  }

  @Get('estado')
  estado(): { ok: boolean } {
    return { ok: true };
  }
}
