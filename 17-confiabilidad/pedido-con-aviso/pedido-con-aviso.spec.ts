import { Injectable } from '@nestjs/common';
import { OnOutboxMessage, OutboxModule, OutboxRelay, OutboxStorage, type OutboxHandlerContext } from '@nestjs/outbox';
import { PostgresOutboxStore, fromDrizzle } from '@nestjs/outbox/postgres';
import { PGlite } from '@electric-sql/pglite';
import { Test } from '@nestjs/testing';
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/pglite';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { DB, PagosService, PedidosService } from './pedidos.js';

const recibidos: { payload: any; clave: string | null }[] = [];

@Injectable()
class OyenteDePrueba {
  @OnOutboxMessage('pedido.creado', { consumer: 'prueba' })
  recibir(payload: unknown, ctx: OutboxHandlerContext) {
    recibidos.push({ payload, clave: ctx.message.key });
  }
}

// PGlite is PostgreSQL compiled to WebAssembly: starting it takes a moment, so one instance is
// shared by the file and the schema is rebuilt before each test.
vi.setConfig({ testTimeout: 30_000, hookTimeout: 30_000 });

describe('pedido-con-aviso', () => {
  let pg: PGlite;
  let db: ReturnType<typeof drizzle>;
  let pedidos: PedidosService;
  let pagos: PagosService;
  let relay: OutboxRelay;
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
    recibidos.length = 0;
    await pg.exec('drop schema if exists nest_outbox cascade; drop table if exists pedidos;');
    await db.execute(sql`create table pedidos (id serial primary key, cliente text not null, total integer not null)`);
    const moduleRef = await Test.createTestingModule({
      // The relay is off: the test drives it by hand with relay.runOnce().
      imports: [OutboxModule.forRoot({ relay: { enabled: false } })],
      providers: [
        { provide: DB, useValue: db },
        {
          provide: PostgresOutboxStore,
          inject: [OutboxStorage],
          useFactory: (almacen: OutboxStorage) => new PostgresOutboxStore({ executor: fromDrizzle(db as never) }, almacen),
        },
        PedidosService,
        PagosService,
        OyenteDePrueba,
      ],
    }).compile();
    await moduleRef.init();
    pedidos = moduleRef.get(PedidosService);
    pagos = moduleRef.get(PagosService);
    relay = moduleRef.get(OutboxRelay);
    cerrar = () => moduleRef.close();
  });

  afterEach(async () => {
    await cerrar();
  });

  it('un pedido bueno guarda la fila y publica el aviso', async () => {
    const pedido = await pedidos.crear('Ana', 30);

    const filas = (await db.execute(sql`select * from pedidos`)).rows;
    expect(filas, 'El pedido debería quedar guardado.').toHaveLength(1);

    const resultado = await relay.runOnce();
    expect(resultado.published, 'El relevo debería publicar un aviso. ¿Llamas a outbox.add dentro de crear()?').toBe(1);
    expect(recibidos[0]?.payload, 'El aviso debería llevar la fila del pedido como carga.').toEqual(pedido);
    expect(recibidos[0]?.clave, 'La clave del aviso debería ser el id del pedido, como texto.').toBe(String(pedido.id));
  });

  it('si el cobro falla, no queda ni pedido ni aviso', async () => {
    pagos.rechazar = true;

    await expect(pedidos.crear('Luis', 50)).rejects.toThrow('tarjeta rechazada');

    const filas = (await db.execute(sql`select * from pedidos`)).rows;
    expect(filas, 'El pedido no debería haberse guardado: el cobro falló dentro de la misma transacción.').toHaveLength(0);

    const resultado = await relay.runOnce();
    expect(resultado.claimed, 'No debería haber ningún aviso pendiente: nadie debe enterarse de un pedido que no existe.').toBe(0);
    expect(recibidos).toHaveLength(0);
  });
});
