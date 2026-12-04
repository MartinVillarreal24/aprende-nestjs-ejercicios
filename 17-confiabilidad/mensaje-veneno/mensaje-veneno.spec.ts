import { PGlite } from '@electric-sql/pglite';
import { Outbox, OutboxDeadLetters, OutboxModule, OutboxRelay, OutboxStorage } from '@nestjs/outbox';
import { PostgresOutboxStore, fromDrizzle } from '@nestjs/outbox/postgres';
import { Test } from '@nestjs/testing';
import { drizzle } from 'drizzle-orm/pglite';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { BienvenidaOyente } from './validacion.js';

// One PGlite (PostgreSQL in WebAssembly) per file; the outbox schema is rebuilt before each test.
vi.setConfig({ testTimeout: 30_000, hookTimeout: 30_000 });

const esperar = (ms: number) => new Promise((resolver) => setTimeout(resolver, ms));

describe('mensaje-veneno', () => {
  let pg: PGlite;
  let db: ReturnType<typeof drizzle>;
  let outbox: Outbox<any>;
  let relay: OutboxRelay;
  let muertos: OutboxDeadLetters;
  let oyente: BienvenidaOyente;
  let cerrar: () => Promise<void>;

  const apuntar = (carga: object) =>
    db.transaction(async (tx) => {
      await outbox.add(tx, { topic: 'usuario.registrado', payload: carga });
    });

  const procesar = async () => {
    for (let i = 0; i < 5; i++) {
      await relay.runOnce();
      await esperar(25);
    }
  };

  beforeAll(async () => {
    pg = new PGlite();
    db = drizzle(pg);
    await pg.waitReady;
  });

  afterAll(async () => {
    await pg.close();
  });

  beforeEach(async () => {
    await pg.exec('drop schema if exists nest_outbox cascade;');
    const moduleRef = await Test.createTestingModule({
      // Up to 5 attempts, so a message that is retried by mistake shows up clearly.
      imports: [
        OutboxModule.forRoot({
          relay: { enabled: false },
          retry: { attempts: 5, backoff: { delay: 10, factor: 1, jitter: 'none' } },
        }),
      ],
      providers: [
        {
          provide: PostgresOutboxStore,
          inject: [OutboxStorage],
          useFactory: (almacen: OutboxStorage) => new PostgresOutboxStore({ executor: fromDrizzle(db as never) }, almacen),
        },
        BienvenidaOyente,
      ],
    }).compile();
    await moduleRef.init();
    outbox = moduleRef.get(Outbox);
    relay = moduleRef.get(OutboxRelay);
    muertos = moduleRef.get(OutboxDeadLetters);
    oyente = moduleRef.get(BienvenidaOyente);
    cerrar = () => moduleRef.close();
  });

  afterEach(async () => {
    await cerrar();
  });

  it('un mensaje válido se procesa con normalidad', async () => {
    await apuntar({ email: 'ana@ejemplo.test' });

    await procesar();

    expect(oyente.enviados).toEqual(['ana@ejemplo.test']);
    expect(await muertos.list()).toHaveLength(0);
  });

  it('un mensaje sin email se descarta al primer intento', async () => {
    await apuntar({});

    await procesar();

    expect(oyente.intentos, 'Un mensaje que nunca se arreglará no debería reintentarse: solo debería haber 1 intento.').toBe(1);
    const fallidos = await muertos.list();
    expect(fallidos).toHaveLength(1);
    expect(fallidos[0].reason, 'El motivo debería ser "rejected" (rechazado), no "exhausted" (intentos agotados).').toBe('rejected');
  });
});
