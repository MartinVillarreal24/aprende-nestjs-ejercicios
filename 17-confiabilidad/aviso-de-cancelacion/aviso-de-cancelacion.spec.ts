import { PGlite } from '@electric-sql/pglite';
import { Outbox, OutboxModule, OutboxRelay, OutboxStorage } from '@nestjs/outbox';
import { PostgresOutboxStore, fromDrizzle } from '@nestjs/outbox/postgres';
import { Test } from '@nestjs/testing';
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/pglite';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { DB, StockOyente, stock } from './stock.js';

// One PGlite (PostgreSQL in WebAssembly) per file; the schema is rebuilt before each test.
vi.setConfig({ testTimeout: 30_000, hookTimeout: 30_000 });

describe('aviso-de-cancelacion', () => {
  let pg: PGlite;
  let db: ReturnType<typeof drizzle>;
  let outbox: Outbox<any>;
  let relay: OutboxRelay;
  let cerrar: () => Promise<void>;

  const unidades = async () => (await db.select().from(stock))[0]?.unidades;

  const cancelar = (producto: string, cantidad: number) =>
    db.transaction(async (tx) => {
      await outbox.add(tx, { topic: 'pedido.cancelado', payload: { producto, unidades: cantidad } });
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
    await pg.exec('drop schema if exists nest_outbox cascade; drop table if exists stock;');
    await db.execute(sql`create table stock (producto text primary key, unidades integer not null)`);
    await db.insert(stock).values({ producto: 'libro', unidades: 5 });
    const moduleRef = await Test.createTestingModule({
      imports: [OutboxModule.forRoot({ relay: { enabled: false }, retry: false })],
      providers: [
        { provide: DB, useValue: db },
        {
          provide: PostgresOutboxStore,
          inject: [OutboxStorage],
          useFactory: (almacen: OutboxStorage) => new PostgresOutboxStore({ executor: fromDrizzle(db as never) }, almacen),
        },
        StockOyente,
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

  it('una cancelación devuelve las unidades al stock', async () => {
    await cancelar('libro', 3);

    const resultado = await relay.runOnce();

    expect(
      resultado.published,
      'El aviso debería publicarse. Si ves un fallo, ¿has decorado devolver() con @OnOutboxMessage y su consumidor?',
    ).toBe(1);
    expect(await unidades(), 'El stock debería pasar de 5 a 8 unidades.').toBe(8);
  });

  it('el consumidor se llama "stock" y la cancelación no se aplica dos veces', async () => {
    await cancelar('libro', 3);
    await relay.runOnce();
    await relay.runOnce();

    const registro = (await db.execute(sql`select consumer from nest_outbox.inbox`)).rows;
    expect(registro, 'La bandeja de entrada debería recordar el mensaje con el consumidor "stock".').toEqual([{ consumer: 'stock' }]);
    expect(await unidades(), 'Un segundo relevo no debería sumar otra vez las unidades.').toBe(8);
  });
});
