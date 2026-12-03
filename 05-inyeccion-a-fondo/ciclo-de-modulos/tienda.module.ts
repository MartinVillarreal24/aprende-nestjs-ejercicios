import { Controller, Get, Injectable, Module } from '@nestjs/common';
import { InventarioModule, InventarioService } from './inventario.module.js';

@Injectable()
export class TiendaService {
  nombre(): string {
    return 'Tienda Central';
  }
}

@Controller('tienda')
export class TiendaController {
  constructor(
    private readonly tienda: TiendaService,
    private readonly inventario: InventarioService,
  ) {}

  @Get()
  ver() {
    return {
      tienda: this.tienda.nombre(),
      existencias: this.inventario.existencias(),
    };
  }
}

// Exercise: TiendaModule and InventarioModule import each other.
@Module({
  imports: [InventarioModule],
  controllers: [TiendaController],
  providers: [TiendaService],
  exports: [TiendaService],
})
export class TiendaModule {}
