import { Controller, Get, Header } from '@nestjs/common';

@Controller('informes')
export class InformesController {
  @Get('ventas')
  @Header('Cache-Control', 'no-store')
  @Header('X-Version', '3')
  ventas(): { total: number } {
    return { total: 120 };
  }
}
