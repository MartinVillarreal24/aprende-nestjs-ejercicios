import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { PRECIO_BASE, MARGEN, PRECIO_DE_VENTA, PreciosModule, precioDeVenta } from './precios.js';

describe('fabrica-de-precios', () => {
  it('PRECIO_DE_VENTA es la base más el margen', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [PreciosModule] }).compile();

    expect(
      moduleRef.get(PRECIO_DE_VENTA),
      'Con base 80 y margen 0.25, PRECIO_DE_VENTA debería ser 100 (80 más el 25 %).',
    ).toBe(100);
  });

  it('el cálculo usa los valores inyectados, no números fijos', async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        { provide: PRECIO_BASE, useValue: 200 },
        { provide: MARGEN, useValue: 0.5 },
        precioDeVenta,
      ],
    }).compile();

    expect(
      moduleRef.get(PRECIO_DE_VENTA),
      'Con base 200 y margen 0.5 debería salir 300: la fábrica debe leer PRECIO_BASE y MARGEN con inject.',
    ).toBe(300);
  });
});
