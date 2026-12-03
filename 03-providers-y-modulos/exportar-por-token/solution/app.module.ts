import { Controller, Get, Inject, Module } from '@nestjs/common';

export const MONEDA = Symbol('MONEDA');

// Exercise: PreciosModule uses the MONEDA token, which AjustesModule provides.
// AjustesModule has to make it available to whoever imports it.
@Module({
  providers: [{ provide: MONEDA, useValue: 'EUR' }],
  exports: [MONEDA],
})
class AjustesModule {}

@Controller('moneda')
class PreciosController {
  constructor(@Inject(MONEDA) private readonly moneda: string) {}

  @Get()
  ver() {
    return this.moneda;
  }
}

@Module({
  imports: [AjustesModule],
  controllers: [PreciosController],
})
class PreciosModule {}

@Module({
  imports: [PreciosModule],
})
export class AppModule {}
