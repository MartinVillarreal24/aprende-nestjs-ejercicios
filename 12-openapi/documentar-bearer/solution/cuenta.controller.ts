import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller()
export class CuentaController {
  @Get('publico')
  publico() {
    return 'hola';
  }

  @Get('cuenta')
  @ApiBearerAuth('jwt')
  cuenta() {
    return { saldo: 10 };
  }
}
