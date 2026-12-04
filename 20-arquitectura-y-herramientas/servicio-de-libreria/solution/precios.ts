import { Injectable, Module } from '@nestjs/common';

// --- The library (in a real workspace: libs/precios/src) -----------------

@Injectable()
export class PreciosService {
  formatear(centimos: number): string {
    return `${(centimos / 100).toFixed(2)} €`;
  }
}

// Exercise: applications that import PreciosModule must be able to inject
// PreciosService.
@Module({
  providers: [PreciosService],
  exports: [PreciosService],
})
export class PreciosModule {}

// --- The application (in a real workspace: apps/tienda/src) --------------

@Injectable()
export class TiendaService {
  constructor(private readonly precios: PreciosService) {}

  etiqueta(centimos: number): string {
    return `Camiseta: ${this.precios.formatear(centimos)}`;
  }
}

@Module({
  imports: [PreciosModule],
  providers: [TiendaService],
})
export class TiendaModule {}
