import { Controller, Get, HostParam } from '@nestjs/common';

@Controller({ host: ':tienda.mitienda.com' })
export class PanelController {
  @Get()
  inicio(@HostParam('tienda') tienda: string): string {
    return `Bienvenido a la tienda ${tienda}`;
  }
}
