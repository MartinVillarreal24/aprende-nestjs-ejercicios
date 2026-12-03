import { Controller, Get } from '@nestjs/common';

// Exercise: serve this controller only for hosts like ana.mitienda.com, where `ana`
// can be any shop name, and answer with "Bienvenido a la tienda ana" (use the real name).
@Controller()
export class PanelController {
  @Get()
  inicio(): string {
    return 'Bienvenido a la tienda';
  }
}
