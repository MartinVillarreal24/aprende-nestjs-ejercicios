import { PGlite } from '@electric-sql/pglite';
import { Outbox, OutboxDeadLetters, OutboxModule, OutboxRelay, OutboxStorage } from '@nestjs/outbox';
import { PostgresOutboxStore, fromDrizzle } from '@nestjs/outbox/postgres';
import { Test } from '@nestjs/testing';
import { drizzle } from 'drizzle-orm/pglite';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { CorreoOyente, opcionesDeLaBandeja } from './reintentos.js';

// One PGlite (PostgreSQL in WebAssembly) per file; the outbox schema is rebuilt before each test.
vi.setConfig({ testTimeout: 30_000, hookTimeout: 30_000 });

const esperar = (ms: number) => new Promise((resolver) => setTimeout(resolver, ms));

describe('reintentos-de-aviso', () => {
  let pg: PGlite;
  let db: ReturnType<typeof drizzle>;
  let outbox: Outbox<any>;
  let relay: OutboxRelay;
  let muertos: OutboxDeadLetters;
  let correo: CorreoOyente;
  let cerrar: () => Promise<void>;

  // Runs the relay a few times, leaving the retry wait to pass between rounds.
  const procesar = async (rondas = 6) => {
    for (let i = 0; i < rondas; i++) {
      await relay.runOnce();
      await esperar(25);
    }
  };

  const apuntar = () =>
    db.transaction(async (tx) => {
      await outbox.add(tx, { topic: 'correo.enviar', payload: { para: 'ana@ejemplo.test' } });
    });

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
      imports: [OutboxModule.forRoot({ relay: { enabled: false }, ...opcionesDeLaBandeja })],
      providers: [
        {
          provide: PostgresOutboxStore,
          inject: [OutboxStorage],
          useFactory: (almacen: OutboxStorage) => new PostgresOutboxStore({ executor: fromDrizzle(db as never) }, almacen),
        },
        CorreoOyente,
      ],
    }).compile();
    await moduleRef.init();
    outbox = moduleRef.get(Outbox);
    relay = moduleRef.get(OutboxRelay);
    muertos = moduleRef.get(OutboxDeadLetters);
    correo = moduleRef.get(CorreoOyente);
    cerrar = () => moduleRef.close();
  });

  afterEach(async () => {
    await cerrar();
  });

  it('se recupera de dos fallos y entrega el correo al tercer intento', async () => {
    correo.fallosPendientes = 2;
    await apuntar();

    await procesar();

    expect(correo.enviados, 'El correo debería haberse enviado al tercer intento. ¿Has configurado `retry` con 3 intentos?').toEqual(['ana@ejemplo.test']);
    expect(correo.intentos).toBe(3);
    expect(await muertos.list()).toHaveLength(0);
  });

  it('si nunca se recupera, se rinde tras 3 intentos y guarda el mensaje como fallido', async () => {
    correo.fallosPendientes = Infinity;
    await apuntar();

    await procesar();

    expect(correo.intentos, 'El relevo debería haber probado exactamente 3 veces.').toBe(3);
    const fallidos = await muertos.list();
    expect(fallidos, 'Tras agotar los intentos el mensaje debería quedar en los mensajes fallidos.').toHaveLength(1);
    expect(fallidos[0]).toMatchObject({ topic: 'correo.enviar', attempts: 3, reason: 'exhausted' });
  });
});
