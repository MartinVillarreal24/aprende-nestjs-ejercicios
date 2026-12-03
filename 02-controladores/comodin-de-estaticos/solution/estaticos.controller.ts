import { Controller, Get, Param } from '@nestjs/common';

@Controller()
export class EstaticosController {
  @Get('estaticos{/*ruta}')
  archivo(@Param('ruta') ruta?: string[]): { archivo: string } {
    return { archivo: (ruta ?? []).join('/') };
  }
}
