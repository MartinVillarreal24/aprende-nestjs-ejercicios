import { createClient } from '@libsql/client';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/libsql';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { aplicarEvento, orders } from './estado.js';

describe('pagos-estado: aplicarEvento', () => {
  let carpeta: string;
  let db: ReturnType<typeof drizzle>;

  beforeEach(async () => {
    carpeta = mkdtempSync(join(tmpdir(), 'estado-pago-'));
    const client = createClient({ url: `file:${join(carpeta, 'test.db')}` });
    await client.executeMultiple(
      "CREATE TABLE orders (id integer PRIMARY KEY AUTOINCREMENT NOT NULL, amount_cents integer NOT NULL, status text DEFAULT 'pending' NOT NULL, payment_id text UNIQUE);",
    );
    db = drizzle({ client });
    await db.insert(orders).values([
      { amountCents: 5000, paymentId: 'pay_1' },
      { amountCents: 800, paymentId: 'pay_2' },
    ]);
  });

  afterEach(() => {
    rmSync(carpeta, { recursive: true, force: true });
  });

  const estado = async (paymentId: string) => (await db.select().from(orders).where(eq(orders.paymentId, paymentId)))[0].status;

  it('un pago correcto marca el pedido como pagado', async () => {
    expect(await aplicarEvento(db, { type: 'payment.succeeded', paymentId: 'pay_1', amountCents: 5000 }), 'Debería devolver true: el pedido cambió.').toBe(true);
    expect(await estado('pay_1')).toBe('paid');
    expect(await estado('pay_2'), 'El otro pedido no se toca.').toBe('pending');
  });

  it('un pago fallido marca el pedido como failed', async () => {
    expect(await aplicarEvento(db, { type: 'payment.failed', paymentId: 'pay_2', amountCents: 800 })).toBe(true);
    expect(await estado('pay_2')).toBe('failed');
  });

  it('un importe que no coincide no marca el pedido como pagado', async () => {
    expect(await aplicarEvento(db, { type: 'payment.succeeded', paymentId: 'pay_1', amountCents: 1 })).toBe(false);
    expect(await estado('pay_1'), 'Con 1 céntimo pagado de 5000 el pedido sigue pendiente.').toBe('pending');
  });

  it('un pedido ya pagado no se deshace con un fallo posterior', async () => {
    await aplicarEvento(db, { type: 'payment.succeeded', paymentId: 'pay_1', amountCents: 5000 });
    expect(await aplicarEvento(db, { type: 'payment.failed', paymentId: 'pay_1', amountCents: 5000 })).toBe(false);
    expect(await estado('pay_1'), 'Un payment.failed tardío no debe quitar un pago ya recibido.').toBe('paid');
  });

  it('un pedido fallido no se paga después, y repetir un evento no cambia nada', async () => {
    await aplicarEvento(db, { type: 'payment.failed', paymentId: 'pay_2', amountCents: 800 });
    expect(await aplicarEvento(db, { type: 'payment.succeeded', paymentId: 'pay_2', amountCents: 800 })).toBe(false);
    expect(await estado('pay_2')).toBe('failed');
    expect(await aplicarEvento(db, { type: 'payment.failed', paymentId: 'pay_2', amountCents: 800 })).toBe(false);
  });

  it('un pago desconocido no lanza error: simplemente no cambia nada', async () => {
    await expect(aplicarEvento(db, { type: 'payment.succeeded', paymentId: 'pay_nada', amountCents: 1 })).resolves.toBe(false);
  });
});
