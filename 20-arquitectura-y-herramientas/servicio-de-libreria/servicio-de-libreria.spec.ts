import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { TiendaModule, TiendaService } from './precios.js';

describe('servicio-de-libreria', () => {
  it('la aplicación puede usar el servicio de la librería', async () => {
    let tienda: TiendaService;
    try {
      const moduleRef = await Test.createTestingModule({
        imports: [TiendaModule],
      }).compile();
      tienda = moduleRef.get(TiendaService);
    } catch (error) {
      throw new Error(
        `TiendaModule no arranca: la librería no expone PreciosService. Revisa PreciosModule. (${String(error).split('\n')[0]})`,
      );
    }

    expect(
      tienda.etiqueta(1999),
      'etiqueta(1999) debería devolver "Camiseta: 19.99 €".',
    ).toBe('Camiseta: 19.99 €');
  });
});
