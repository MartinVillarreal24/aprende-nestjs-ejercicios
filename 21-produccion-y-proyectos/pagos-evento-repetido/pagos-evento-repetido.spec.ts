import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { orders, procesar, processedEvents } from './repetido.js';

describe('pagos-evento-repetido: procesar', () => {
  let carpeta: string;
  let db: ReturnType<typeof drizzle>;

  beforeEach(async () => {
    carpeta = mkdtempSync(join(tmpdir(), 'repetido-'));
    const client = createClient({ url: `file:${join(carpeta, 'test.db')}` });
    await client.executeMultiple(`
      CREATE TABLE orders (id integer PRIMARY KEY AUTOINCREMENT NOT NULL, status text DEFAULT 'pending' NOT NULL, payment_id text NOT NULL);
      CREATE TABLE processed_events (event_id text PRIMARY KEY NOT NULL, type text NOT NULL);
    `);
    db = drizzle({ client });
    await db.insert(orders).values({ paymentId: 'pay_1' });
  });

  afterEach(() => {
    rmSync(carpeta, { recursive: true, force: true });
  });

  const ok = { type: 'payment.succeeded', paymentId: 'pay_1' };

  it('la primera vez aplica el evento y lo anota', async () => {
    expect(await procesar(db, 'evt_1', ok)).toBe('procesado');
    expect((await db.select().from(orders))[0].status).toBe('paid');
    expect(await db.select().from(processedEvents)).toEqual([{ eventId: 'evt_1', type: 'payment.succeeded' }]);
  });

  it('el mismo id otra vez devuelve duplicado y no vuelve a aplicar nada', async () => {
    await procesar(db, 'evt_1', ok);
    expect(await procesar(db, 'evt_1', ok), 'Un id ya visto debería devolver "duplicado".').toBe('duplicado');
  });

  it('un duplicado no repite el efecto aunque el pedido haya cambiado entre tanto', async () => {
    await procesar(db, 'evt_1', ok);
    await db.update(orders).set({ status: 'refunded' });
    await procesar(db, 'evt_1', ok);
    expect((await db.select().from(orders))[0].status, 'El duplicado no debe volver a ejecutar el efecto.').toBe('refunded');
  });

  it('si aplicar() falla, el id no queda anotado y el reintento puede funcionar', async () => {
    await expect(procesar(db, 'evt_2', { type: 'payment.refunded', paymentId: 'pay_1' })).rejects.toThrow('Evento no soportado');
    expect(
      await db.select().from(processedEvents),
      'Si el efecto falla, anotar el id y aplicar el evento deben deshacerse juntos.',
    ).toEqual([]);
    expect(await procesar(db, 'evt_2', ok), 'El reintento del proveedor con el mismo id debería poder procesarse.').toBe('procesado');
  });

  it('ids distintos se procesan cada uno', async () => {
    expect(await procesar(db, 'evt_a', ok)).toBe('procesado');
    expect(await procesar(db, 'evt_b', ok)).toBe('procesado');
  });
});
