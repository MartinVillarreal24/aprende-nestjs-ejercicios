import { Controller, Get } from '@nestjs/common';

@Controller()
export class CuentaController {
  @Get('publico')
  publico() {
    return 'hola';
  }

  @Get('cuenta')
  cuenta() {
    return { saldo: 10 };
  }
}
