import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { AppModule, PedidosService, PreciosService } from './modulos.js';

describe('exportar-el-servicio', () => {
  async function arrancar() {
    try {
      const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
      return await moduleRef.init().then(() => moduleRef);
    } catch (error) {
      const primeraLinea = String((error as Error).message).split('\n')[0];
      expect.fail(`La aplicación no arranca. Nest dice: ${primeraLinea}`);
    }
  }

  it('la aplicación arranca y PedidosService calcula el total', async () => {
    const moduleRef = await arrancar();
    const pedidos = moduleRef.get(PedidosService, { strict: false });
    expect(pedidos.total(['taza', 'plato']), 'La taza vale 1500 y el plato 500: el total debería ser 2000.').toBe(2000);
  });

  it('hay una sola instancia de PreciosService, compartida', async () => {
    const moduleRef = await arrancar();
    const pedidos = moduleRef.get(PedidosService, { strict: false }) as unknown as { precios: PreciosService };
    const precios = moduleRef.get(PreciosService, { strict: false });
    expect(
      pedidos.precios,
      'PedidosService debería usar el PreciosService de PreciosModule. No lo vuelvas a registrar en PedidosModule: expórtalo.',
    ).toBe(precios);
  });
});
