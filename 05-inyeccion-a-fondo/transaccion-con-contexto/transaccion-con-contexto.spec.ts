import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import {
  AppModule,
  RepositorioService,
  TransaccionService,
} from './app.module.js';

describe('transaccion-con-contexto', () => {
  it('cada transacción ve su propio número, sin pasarlo como argumento', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    const transaccion = moduleRef.get(TransaccionService);
    const repositorio = moduleRef.get(RepositorioService);

    const [a, b] = await Promise.all([
      transaccion.ejecutar(() => repositorio.guardar('pedido')),
      transaccion.ejecutar(() => repositorio.guardar('pago')),
    ]);
    const fuera = await repositorio.guardar('suelto');
    await moduleRef.close();

    expect(
      a,
      'La primera llamada debería guardar con "tx-1". Dentro de ejecutar(), ejecuta el trabajo con almacen.run({ transaccion: ... }, trabajo).',
    ).toBe('pedido: tx-1');
    expect(b, 'La segunda llamada, aunque sea a la vez, debería ver "tx-2".').toBe(
      'pago: tx-2',
    );
    expect(
      fuera,
      'Fuera de una transacción no debería haber número.',
    ).toBe('suelto: sin transacción');
  });
});
