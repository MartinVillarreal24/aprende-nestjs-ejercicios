import { Test } from '@nestjs/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { AppModule, Conexion, configurarApp } from './cierre.js';

const SENALES = ['SIGTERM', 'SIGINT'] as const;

describe('cierre-ordenado', () => {
  const previos = Object.fromEntries(SENALES.map((s) => [s, process.listeners(s)]));

  afterEach(() => {
    // Leave the test process as we found it.
    for (const senal of SENALES) {
      for (const oyente of process.listeners(senal)) {
        if (!previos[senal].includes(oyente)) process.removeListener(senal, oyente);
      }
    }
  });

  it('configurarApp escucha SIGTERM y SIGINT', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    const antes = SENALES.map((s) => process.listenerCount(s));

    configurarApp(app);

    SENALES.forEach((senal, i) => {
      expect(
        process.listenerCount(senal),
        `Tras configurarApp(app) la aplicación debería escuchar ${senal}. Prueba con app.enableShutdownHooks().`,
      ).toBeGreaterThan(antes[i]);
    });
    await app.close();
  });

  it('al cerrar la aplicación, la conexión se marca como cerrada', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    configurarApp(app);
    await app.init();
    const conexion = app.get(Conexion);
    expect(conexion.cerrada).toBe(false);

    await app.close();

    expect(
      conexion.cerrada,
      'Al cerrar la aplicación, Conexion debería ponerse cerrada = true. Implementa onApplicationShutdown().',
    ).toBe(true);
  });
});
