import { Controller, Get } from '@nestjs/common';

@Controller('informes')
export class InformesController {
  // Exercise: add two response headers with decorators:
  // Cache-Control: no-store and X-Version: 3
  @Get('ventas')
  ventas(): { total: number } {
    return { total: 120 };
  }
}
