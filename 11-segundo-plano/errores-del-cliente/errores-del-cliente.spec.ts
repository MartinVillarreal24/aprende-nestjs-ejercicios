import { HttpException } from '@nestjs/common';
import { HttpClientModule } from '@nestjs/http-client';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { ProductosService } from './productos.service.js';

async function servicioCon(fetchFalso: unknown) {
  const moduleRef = await Test.createTestingModule({
    // retry: false para no esperar reintentos; timeout corto para la prueba del tiempo de espera.
    imports: [HttpClientModule.register({ baseUrl: 'https://api.ejemplo.test', retry: false, timeout: 30, fetch: fetchFalso as typeof fetch })],
    providers: [ProductosService],
  }).compile();
  return moduleRef.get(ProductosService);
}

async function estadoDe(promesa: Promise<unknown>): Promise<number | string> {
  try {
    await promesa;
    return 'sin error';
  } catch (error) {
    return error instanceof HttpException ? error.getStatus() : `error inesperado: ${(error as Error).constructor.name}`;
  }
}

describe('errores-del-cliente', () => {
  it('devuelve el producto cuando todo va bien', async () => {
    const servicio = await servicioCon(async () => Response.json({ id: 1, nombre: 'Lámpara' }));

    expect(await servicio.obtener(1), 'obtener(1) debería devolver el producto.').toEqual({ id: 1, nombre: 'Lámpara' });
  });

  it('un 404 externo se convierte en un 404', async () => {
    const servicio = await servicioCon(async () => Response.json({ error: 'no existe' }, { status: 404 }));

    expect(await estadoDe(servicio.obtener(9)), 'Un 404 del servicio externo debería llegar como HttpException 404 (opción forward de toHttpException).').toBe(404);
  });

  it('un 500 externo se convierte en un 502', async () => {
    const servicio = await servicioCon(async () => Response.json({ error: 'caído' }, { status: 500 }));

    expect(await estadoDe(servicio.obtener(1)), 'Un 500 del servicio externo debería llegar como 502 Bad Gateway.').toBe(502);
  });

  it('un tiempo de espera agotado se convierte en un 504', async () => {
    const colgado = (_url: unknown, init?: RequestInit) =>
      new Promise((_resolver, rechazar) => {
        init?.signal?.addEventListener('abort', () => rechazar(init.signal?.reason));
      });
    const servicio = await servicioCon(colgado);

    expect(await estadoDe(servicio.obtener(1)), 'Un tiempo de espera agotado debería llegar como 504 Gateway Timeout.').toBe(504);
  });
});
