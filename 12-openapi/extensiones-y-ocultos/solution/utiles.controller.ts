import { Controller, Get } from '@nestjs/common';
import { ApiExcludeEndpoint, ApiExtension, ApiOperation } from '@nestjs/swagger';

@Controller('utiles')
export class UtilesController {
  @Get('reportes')
  @ApiExtension('x-rate-limit', { porMinuto: 10 })
  reportes() {
    return [];
  }

  @Get('antiguo')
  @ApiOperation({ deprecated: true })
  antiguo() {
    return [];
  }

  @Get('depuracion')
  @ApiExcludeEndpoint()
  depuracion() {
    return { memoria: 1 };
  }
}
