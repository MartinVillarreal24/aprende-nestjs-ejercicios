import { Controller, Get, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { Publica, SesionGuard } from './sesion.guard.js';

@Controller('cuenta')
class CuentaController {
  @Get()
  privada() {
    return { privada: true };
  }

  @Get('bienvenida')
  @Publica()
  bienvenida() {
    return { bienvenida: true };
  }
}

@Publica()
@Controller('ayuda')
class AyudaController {
  @Get()
  ver() {
    return { ayuda: true };
  }
}

@Module({
  controllers: [CuentaController, AyudaController],
  providers: [{ provide: APP_GUARD, useClass: SesionGuard }],
})
export class AppModule {}
