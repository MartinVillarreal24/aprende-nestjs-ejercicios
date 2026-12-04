import { BadRequestException, ConflictException } from '@nestjs/common';
import { createClient } from '@libsql/client';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/libsql';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cartItems, comprar, orderItems, orders, products } from './compra.js';

describe('tienda-compra: comprar', () => {
  let carpeta: string;
  let db: ReturnType<typeof drizzle>;

  beforeEach(async () => {
    carpeta = mkdtempSync(join(tmpdir(), 'compra-'));
    const client = createClient({ url: `file:${join(carpeta, 'test.db')}` });
    await client.executeMultiple(`
      CREATE TABLE products (id integer PRIMARY KEY AUTOINCREMENT NOT NULL, name text NOT NULL, price_cents integer NOT NULL, stock integer NOT NULL CHECK (stock >= 0), active integer DEFAULT true NOT NULL);
      CREATE TABLE cart_items (user_id integer NOT NULL, product_id integer NOT NULL, quantity integer NOT NULL, PRIMARY KEY (user_id, product_id));
      CREATE TABLE orders (id integer PRIMARY KEY AUTOINCREMENT NOT NULL, user_id integer NOT NULL, status text DEFAULT 'placed' NOT NULL, total_cents integer NOT NULL);
      CREATE TABLE order_items (id integer PRIMARY KEY AUTOINCREMENT NOT NULL, order_id integer NOT NULL, product_id integer NOT NULL, name text NOT NULL, unit_price_cents integer NOT NULL, quantity integer NOT NULL);
    `);
    db = drizzle({ client });
    await db.insert(products).values([
      { name: 'Taza', priceCents: 1500, stock: 5 },
      { name: 'Plato', priceCents: 700, stock: 1 },
    ]);
  });

  afterEach(() => {
    rmSync(carpeta, { recursive: true, force: true });
  });

  const stock = async (id: number) => (await db.select().from(products).where(eq(products.id, id)))[0].stock;

  it('crea el pedido, descuenta el stock, copia los precios y vacía el carrito', async () => {
    await db.insert(cartItems).values([
      { userId: 1, productId: 1, quantity: 2 },
      { userId: 1, productId: 2, quantity: 1 },
    ]);

    const pedido = await comprar(db, 1);

    expect(pedido.totalCents, 'El total debería ser 2 x 1500 + 1 x 700 = 3700.').toBe(3700);
    expect(pedido.status).toBe('placed');
    expect(pedido.items).toEqual([
      { productId: 1, name: 'Taza', unitPriceCents: 1500, quantity: 2 },
      { productId: 2, name: 'Plato', unitPriceCents: 700, quantity: 1 },
    ]);
    expect(await stock(1), 'Quedan 3 tazas.').toBe(3);
    expect(await stock(2), 'No quedan platos.').toBe(0);
    expect(await db.select().from(cartItems), 'El carrito debería quedar vacío.').toEqual([]);
    expect(await db.select().from(orderItems), 'Cada línea debería guardarse en order_items.').toHaveLength(2);
  });

  it('un carrito vacío es un BadRequestException', async () => {
    await expect(comprar(db, 1)).rejects.toBeInstanceOf(BadRequestException);
  });

  it('si una línea no tiene stock, no cambia nada: ni stock, ni carrito, ni pedidos', async () => {
    await db.insert(cartItems).values([
      { userId: 1, productId: 1, quantity: 2 },
      { userId: 1, productId: 2, quantity: 2 }, // only 1 plato
    ]);

    await expect(comprar(db, 1), 'Pedir 2 platos con 1 en stock debería lanzar ConflictException.').rejects.toBeInstanceOf(ConflictException);

    expect(await stock(1), 'Las tazas ya descontadas deberían volver: la transacción se deshace entera.').toBe(5);
    expect(await db.select().from(cartItems), 'El carrito debería seguir como estaba.').toHaveLength(2);
    expect(await db.select().from(orders)).toEqual([]);
  });

  it('un producto inactivo no se puede comprar', async () => {
    await db.update(products).set({ active: false }).where(eq(products.id, 1));
    await db.insert(cartItems).values({ userId: 1, productId: 1, quantity: 1 });
    await expect(comprar(db, 1)).rejects.toBeInstanceOf(ConflictException);
  });

  it('el precio de un pedido no cambia si el producto cambia después', async () => {
    await db.insert(cartItems).values({ userId: 1, productId: 1, quantity: 1 });
    const pedido = await comprar(db, 1);
    await db.update(products).set({ priceCents: 9999 }).where(eq(products.id, 1));
    const guardadas = await db.select().from(orderItems).where(eq(orderItems.orderId, pedido.id));
    expect(guardadas[0].unitPriceCents, 'order_items debe guardar el precio del momento de la compra.').toBe(1500);
  });

  it('diez personas compran la última unidad, una tras otra: solo una lo consigue', async () => {
    for (let usuario = 1; usuario <= 10; usuario++) {
      await db.insert(cartItems).values({ userId: usuario, productId: 2, quantity: 1 });
    }

    const resultados: PromiseSettledResult<unknown>[] = [];
    for (let usuario = 1; usuario <= 10; usuario++) {
      resultados.push(...(await Promise.allSettled([comprar(db, usuario)])));
    }

    const exitos = resultados.filter((r) => r.status === 'fulfilled');
    const conflictos = resultados.filter((r) => r.status === 'rejected' && r.reason instanceof ConflictException);
    expect(exitos, 'Solo una compra debería salir bien: había una unidad.').toHaveLength(1);
    expect(conflictos, 'Las otras nueve deberían fallar con ConflictException.').toHaveLength(9);
    expect(await stock(2), 'El stock nunca baja de 0.').toBe(0);
    expect(await db.select().from(orders)).toHaveLength(1);
  });
});
