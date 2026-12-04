import { PGlite } from '@electric-sql/pglite';
import { Injectable } from '@nestjs/common';
import { OnOutboxMessage, Outbox, OutboxModule, OutboxRelay, OutboxStorage } from '@nestjs/outbox';
import { PostgresOutboxStore, fromDrizzle } from '@nestjs/outbox/postgres';
import { Test } from '@nestjs/testing';
import { drizzle } from 'drizzle-orm/pglite';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { TransporteAnalitica, elegirDestino } from './rutas.js';

const locales: string[] = [];

@Injectable()
class OyenteLocal {
  @OnOutboxMessage(['pedido.creado', 'analitica.pedido.creado'], { consumer: 'local' })
  recibir(_carga: unknown, ctx: { message: { topic: string } }) {
    locales.push(ctx.message.topic);
  }
}

// One PGlite (PostgreSQL in WebAssembly) per file; the outbox schema is rebuilt before each test.
vi.setConfig({ testTimeout: 30_000, hookTimeout: 30_000 });

describe('rutas-de-mensajes', () => {
  let pg: PGlite;
  let db: ReturnType<typeof drizzle>;
  let outbox: Outbox<any>;
  let relay: OutboxRelay;
  let analitica: TransporteAnalitica;
  let cerrar: () => Promise<void>;

  beforeAll(async () => {
    pg = new PGlite();
    db = drizzle(pg);
    await pg.waitReady;
  });

  afterAll(async () => {
    await pg.close();
  });

  beforeEach(async () => {
    locales.length = 0;
    await pg.exec('drop schema if exists nest_outbox cascade;');
    analitica = new TransporteAnalitica();
    const moduleRef = await Test.createTestingModule({
      imports: [
        OutboxModule.forRoot({
          relay: { enabled: false },
          retry: false,
          transports: { analitica },
          route: elegirDestino,
        }),
      ],
      providers: [
        {
          provide: PostgresOutboxStore,
          inject: [OutboxStorage],
          useFactory: (almacen: OutboxStorage) => new PostgresOutboxStore({ executor: fromDrizzle(db as never) }, almacen),
        },
        OyenteLocal,
      ],
    }).compile();
    await moduleRef.init();
    outbox = moduleRef.get(Outbox);
    relay = moduleRef.get(OutboxRelay);
    cerrar = () => moduleRef.close();
  });

  afterEach(async () => {
    await cerrar();
  });

  it('un aviso de analítica va al transporte de analítica y no a los oyentes locales', async () => {
    await db.transaction(async (tx) => {
      await outbox.add(tx, { topic: 'analitica.pedido.creado', payload: { id: 1 } });
    });

    await relay.runOnce();

    expect(
      analitica.enviados.map((m) => m.topic),
      'El aviso "analitica.pedido.creado" debería llegar al transporte de analítica. ¿Devuelve elegirDestino() "analitica"?',
    ).toEqual(['analitica.pedido.creado']);
    expect(locales, 'Y no debería ejecutar a los oyentes locales.').toEqual([]);
  });

  it('un aviso normal se queda en los oyentes locales', async () => {
    await db.transaction(async (tx) => {
      await outbox.add(tx, { topic: 'pedido.creado', payload: { id: 1 } });
    });

    await relay.runOnce();

    expect(locales).toEqual(['pedido.creado']);
    expect(analitica.enviados, 'Un aviso que no empieza por "analitica." no debería ir al transporte de analítica.').toEqual([]);
  });

  it('elegirDestino() decide solo por el prefijo del tema', () => {
    const mensaje = (topic: string) => ({ topic }) as never;

    expect(elegirDestino(mensaje('analitica.visita'))).toBe('analitica');
    expect(elegirDestino(mensaje('pedido.analitica.x')), 'Solo cuenta el principio del tema.').toBe('local');
  });
});
