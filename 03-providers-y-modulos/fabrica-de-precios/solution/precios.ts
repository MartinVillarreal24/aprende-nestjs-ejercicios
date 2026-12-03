import { Injectable, Module, Provider } from '@nestjs/common';

export const PRECIO_BASE = 'PRECIO_BASE';
export const MARGEN = 'MARGEN';
export const PRECIO_DE_VENTA = 'PRECIO_DE_VENTA';

@Injectable()
export class TiendaService {
  constructor() {}
}

// Exercise: build PRECIO_DE_VENTA with a factory: the base price plus the margin
// (a fraction: 0.25 is 25 %). Receive PRECIO_BASE and MARGEN through `inject`.
export const precioDeVenta: Provider = {
  provide: PRECIO_DE_VENTA,
  useFactory: (base: number, margen: number) => base * (1 + margen),
  inject: [PRECIO_BASE, MARGEN],
};

@Module({
  providers: [
    { provide: PRECIO_BASE, useValue: 80 },
    { provide: MARGEN, useValue: 0.25 },
    precioDeVenta,
  ],
  exports: [PRECIO_DE_VENTA],
})
export class PreciosModule {}
