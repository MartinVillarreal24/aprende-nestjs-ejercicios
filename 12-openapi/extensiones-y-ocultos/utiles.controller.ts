import { Controller, Get } from '@nestjs/common';

@Controller('utiles')
export class UtilesController {
  @Get('reportes')
  reportes() {
    return [];
  }

  @Get('antiguo')
  antiguo() {
    return [];
  }

  @Get('depuracion')
  depuracion() {
    return { memoria: 1 };
  }
}
