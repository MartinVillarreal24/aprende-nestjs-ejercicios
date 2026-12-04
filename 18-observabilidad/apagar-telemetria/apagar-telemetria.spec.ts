import { Injectable, Module, type BeforeApplicationShutdown, type OnModuleDestroy } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { OTEL_SDK, TelemetriaModule } from './telemetria.js';

describe('apagar-telemetria', () => {
  async function montar() {
    const eventos: string[] = [];
    let terminado = false;

    @Injectable()
    class OtroProveedor implements OnModuleDestroy, BeforeApplicationShutdown {
      onModuleDestroy() {
        eventos.push('onModuleDestroy');
      }

      beforeApplicationShutdown() {
        eventos.push('beforeApplicationShutdown');
      }
    }

    const sdk = {
      async shutdown() {
        eventos.push('sdk.shutdown');
        await new Promise((resolver) => setTimeout(resolver, 20));
        terminado = true;
      },
    };

    @Module({ providers: [OtroProveedor] })
    class OtroModulo {}

    const moduleRef = await Test.createTestingModule({
      imports: [OtroModulo, TelemetriaModule],
    })
      .overrideProvider(OTEL_SDK)
      .useValue(sdk)
      .compile();
    return { app: moduleRef.createNestApplication(), eventos, terminado: () => terminado };
  }

  it('no apaga nada mientras la aplicación vive', async () => {
    const { app, eventos } = await montar();
    await app.init();

    expect(eventos, 'Durante la vida de la aplicación el SDK no debería apagarse.').toEqual([]);
    await app.close();
  });

  it('apaga el SDK una sola vez, al final del cierre', async () => {
    const { app, eventos } = await montar();
    await app.init();

    await app.close();

    expect(
      eventos,
      'El SDK debería apagarse después de onModuleDestroy y beforeApplicationShutdown de los demás: usa onApplicationShutdown.',
    ).toEqual(['onModuleDestroy', 'beforeApplicationShutdown', 'sdk.shutdown']);
  });

  it('espera a que el SDK termine de enviar antes de dar por cerrada la aplicación', async () => {
    const { app, terminado } = await montar();
    await app.init();

    await app.close();

    expect(terminado(), 'app.close() debería esperar a que shutdown() termine (devuelve su promesa).').toBe(true);
  });
});
