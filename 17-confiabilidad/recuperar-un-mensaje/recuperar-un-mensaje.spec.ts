import { PGlite } from '@electric-sql/pglite';
import { Outbox, OutboxDeadLetters, OutboxModule, OutboxRelay, OutboxStorage } from '@nestjs/outbox';
import { PostgresOutboxStore, fromDrizzle } from '@nestjs/outbox/postgres';
import { Test } from '@nestjs/testing';
import { drizzle } from 'drizzle-orm/pglite';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { FacturaOyente, OperacionesService } from './operaciones.js';

// One PGlite (PostgreSQL in WebAssembly) per file; the outbox schema is rebuilt before each test.
vi.setConfig({ testTimeout: 30_000, hookTimeout: 30_000 });

describe('recuperar-un-mensaje', () => {
  let pg: PGlite;
  let db: ReturnType<typeof drizzle>;
  let outbox: Outbox<any>;
  let relay: OutboxRelay;
  let muertos: OutboxDeadLetters;
  let facturas: FacturaOyente;
  let operaciones: OperacionesService;
  let cerrar: () => Promise<void>;

  const apuntar = (topic: string, payload: object) =>
    db.transaction(async (tx) => {
      await outbox.add(tx, { topic, payload });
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
      imports: [OutboxModule.forRoot({ relay: { enabled: false } })],
      providers: [
        {
          provide: PostgresOutboxStore,
          inject: [OutboxStorage],
          useFactory: (almacen: OutboxStorage) => new PostgresOutboxStore({ executor: fromDrizzle(db as never) }, almacen),
        },
        FacturaOyente,
        OperacionesService,
      ],
    }).compile();
    await moduleRef.init();
    outbox = moduleRef.get(Outbox);
    relay = moduleRef.get(OutboxRelay);
    muertos = moduleRef.get(OutboxDeadLetters);
    facturas = moduleRef.get(FacturaOyente);
    operaciones = moduleRef.get(OperacionesService);
    cerrar = () => moduleRef.close();
  });

  afterEach(async () => {
    await cerrar();
  });

  it('reenviar() devuelve los mensajes fallidos a la bandeja y se entregan', async () => {
    await apuntar('factura.emitir', { pedido: 7 });
    await relay.runOnce();
    expect(await muertos.list(), 'El proveedor caído debería haber dejado el mensaje como fallido.').toHaveLength(1);

    facturas.proveedorCaido = false;
    const reencolados = await operaciones.reenviar('factura.emitir');
    await relay.runOnce();

    expect(reencolados, 'reenviar() debería devolver cuántos mensajes reencoló.').toBe(1);
    expect(facturas.emitidas, 'Tras reenviar, la factura debería emitirse.').toEqual([7]);
    expect(await muertos.list()).toHaveLength(0);
  });

  it('solo toca los mensajes del tema pedido', async () => {
    await apuntar('factura.emitir', { pedido: 7 });
    await apuntar('factura.anular', { pedido: 8 });
    await relay.runOnce();
    expect(await muertos.list(), 'Los dos mensajes deberían haber quedado como fallidos.').toHaveLength(2);

    facturas.proveedorCaido = false;
    await operaciones.reenviar('factura.emitir');

    const restantes = (await muertos.list()).map((m) => m.topic);
    expect(restantes, 'Los fallidos de otros temas deberían seguir ahí: reenviar() solo debe tocar el tema pedido.').toEqual(['factura.anular']);
  });
});
