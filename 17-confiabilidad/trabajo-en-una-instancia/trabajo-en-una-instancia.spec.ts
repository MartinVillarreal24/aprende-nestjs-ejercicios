import { Injectable, Module } from '@nestjs/common';
import { InMemoryLockStore, LocksModule, LocksStorage } from '@nestjs/locks';
import { Test } from '@nestjs/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { InformeService } from './informe.js';

describe('trabajo-en-una-instancia', () => {
  let a: InformeService;
  let b: InformeService;
  let cerrar: () => Promise<void>;

  // Two "instances" of the application that share one lock store, like two servers sharing Redis.
  beforeEach(async () => {
    const compartido = new InMemoryLockStore();

    @Injectable()
    class RegistroDelAlmacen {
      constructor(almacen: LocksStorage) {
        almacen.registerSource(compartido);
      }
    }

    @Module({
      imports: [LocksModule.forRoot()],
      providers: [InformeService, RegistroDelAlmacen],
    })
    class Instancia {}

    const instanciaA = await Test.createTestingModule({ imports: [Instancia] }).compile();
    const instanciaB = await Test.createTestingModule({ imports: [Instancia] }).compile();
    await instanciaA.init();
    await instanciaB.init();
    a = instanciaA.get(InformeService);
    b = instanciaB.get(InformeService);
    cerrar = async () => {
      await instanciaA.close();
      await instanciaB.close();
    };
  });

  afterEach(async () => {
    await cerrar();
  });

  it('solo la primera instancia que llega ejecuta el informe', async () => {
    await a.generar();
    await b.generar();

    expect(a.ejecuciones, 'La instancia A llegó primero y debería haber ejecutado el informe.').toBe(1);
    expect(b.ejecuciones, 'La instancia B no es la dueña del arrendamiento: debería haberse saltado el informe. ¿Has añadido @OnOneInstance?').toBe(0);
  });

  it('la instancia dueña sigue ejecutándolo en cada pasada', async () => {
    await a.generar();
    await b.generar();
    await a.generar();
    await b.generar();

    expect(a.ejecuciones + b.ejecuciones, 'Entre las dos instancias deberían sumarse exactamente 2 ejecuciones.').toBe(2);
    expect(a.ejecuciones, 'La dueña del arrendamiento ejecuta todas las pasadas.').toBe(2);
  });
});
