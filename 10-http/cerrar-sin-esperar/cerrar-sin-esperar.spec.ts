import { Controller, Get, Module } from '@nestjs/common';
import type { AddressInfo } from 'node:net';
import { setTimeout as esperar } from 'node:timers/promises';
import { describe, expect, it } from 'vitest';
import { crearApp } from './crear-app.js';

@Controller()
class LentoController {
  // A response that takes about 4 seconds to finish.
  @Get('lento')
  async *lento(): AsyncGenerator<string> {
    for (let i = 0; i < 40; i++) {
      yield `trozo ${i}\n`;
      await esperar(100);
    }
  }
}

@Module({ controllers: [LentoController] })
class AppModule {}

describe('cerrar-sin-esperar: crearApp()', () => {
  it('cierra la aplicación sin esperar a una respuesta larga', async () => {
    const app = await crearApp(AppModule);
    await app.listen(0);
    const puerto = (app.getHttpServer().address() as AddressInfo).port;

    const control = new AbortController();
    const respuesta = fetch(`http://127.0.0.1:${puerto}/lento`, { signal: control.signal }).then((r) => r.text()).catch(() => 'cortada');
    await esperar(300);

    const inicio = Date.now();
    await app.close();
    const duracion = Date.now() - inicio;
    control.abort();
    await respuesta;

    expect(duracion, `app.close() tardó ${duracion} ms: esperó a que terminara la respuesta de 4 segundos. Crea la aplicación con forceCloseConnections: true.`).toBeLessThan(1000);
  }, 15_000);
});
