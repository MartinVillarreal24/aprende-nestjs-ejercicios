import { Controller, Get, Module } from '@nestjs/common';
import { ApiOkResponse } from '@nestjs/swagger';
import { CuentaEntity } from './cuenta.dto.js';

@Controller('cuentas')
export class CuentasController {
  @Get()
  @ApiOkResponse({ type: CuentaEntity })
  una(): CuentaEntity {
    return { id: 1, email: 'ana@example.com', claveInterna: 'x' };
  }
}

@Module({ controllers: [CuentasController] })
export class AppModule {}
