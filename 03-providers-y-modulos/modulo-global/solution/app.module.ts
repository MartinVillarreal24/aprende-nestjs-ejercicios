import { Controller, Get, Global, Injectable, Module } from '@nestjs/common';

@Injectable()
class AjustesService {
  readonly moneda = 'EUR';
}

// Exercise: make this module global, so any module can use AjustesService
// without importing AjustesModule.
@Global()
@Module({
  providers: [AjustesService],
  exports: [AjustesService],
})
class AjustesModule {}

@Controller('precios')
class PreciosController {
  constructor(private readonly ajustes: AjustesService) {}

  @Get()
  moneda() {
    return this.ajustes.moneda;
  }
}

// PreciosModule does NOT import AjustesModule on purpose.
@Module({
  controllers: [PreciosController],
})
class PreciosModule {}

@Module({
  imports: [AjustesModule, PreciosModule],
})
export class AppModule {}
