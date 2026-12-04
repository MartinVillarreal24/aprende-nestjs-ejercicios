import { NotFoundException } from '@nestjs/common';
import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Carrito, cartItems, products } from './carrito.js';

describe('tienda-carrito: Carrito', () => {
  let carpeta: string;
  let carrito: Carrito;
  let db: ReturnType<typeof drizzle>;

  beforeEach(async () => {
    carpeta = mkdtempSync(join(tmpdir(), 'carrito-'));
    const client = createClient({ url: `file:${join(carpeta, 'test.db')}` });
    await client.executeMultiple(`
      CREATE TABLE products (id integer PRIMARY KEY AUTOINCREMENT NOT NULL, name text NOT NULL, price_cents integer NOT NULL, stock integer NOT NULL, active integer DEFAULT true NOT NULL);
      CREATE TABLE cart_items (user_id integer NOT NULL, product_id integer NOT NULL, quantity integer NOT NULL, PRIMARY KEY (user_id, product_id));
    `);
    db = drizzle({ client });
    await db.insert(products).values([
      { name: 'Taza', priceCents: 1500, stock: 5 },
      { name: 'Plato', priceCents: 700, stock: 1 },
      { name: 'Descatalogado', priceCents: 100, stock: 9, active: false },
    ]);
    carrito = new Carrito(db);
  });

  afterEach(() => {
    rmSync(carpeta, { recursive: true, force: true });
  });

  it('poner() deja la línea con esa cantidad y devuelve el carrito con el total', async () => {
    const res = await carrito.poner(1, 1, 2);
    expect(res.items, 'El carrito debería tener una línea de la taza con cantidad 2.').toEqual([
      { productId: 1, name: 'Taza', priceCents: 1500, quantity: 2, available: true },
    ]);
    expect(res.totalCents).toBe(3000);
  });

  it('poner() dos veces lo mismo no suma ni falla (es idempotente)', async () => {
    await carrito.poner(1, 1, 2);
    const res = await carrito.poner(1, 1, 2);
    expect(res.items, 'Repetir la misma petición debería dejar una sola línea con cantidad 2.').toHaveLength(1);
    expect(res.items[0].quantity).toBe(2);
    const cambiada = await carrito.poner(1, 1, 4);
    expect(cambiada.items[0].quantity, 'Poner otra cantidad la reemplaza, no la suma.').toBe(4);
  });

  it('cada persona tiene su carrito', async () => {
    await carrito.poner(1, 1, 1);
    await carrito.poner(2, 2, 1);
    expect((await carrito.ver(1)).items.map((i) => i.productId)).toEqual([1]);
    expect((await carrito.ver(2)).items.map((i) => i.productId)).toEqual([2]);
  });

  it('un producto desconocido o inactivo lanza NotFoundException', async () => {
    await expect(carrito.poner(1, 99, 1)).rejects.toBeInstanceOf(NotFoundException);
    await expect(carrito.poner(1, 3, 1), 'Un producto inactivo no se puede añadir.').rejects.toBeInstanceOf(NotFoundException);
  });

  it('el carrito no reserva stock: avisa si una línea ya no se puede comprar', async () => {
    await carrito.poner(1, 2, 3); // only 1 plato in stock
    const res = await carrito.ver(1);
    expect(res.items[0].available, 'Pedir 3 platos con 1 en stock debería marcarse como available: false.').toBe(false);
    expect(res.totalCents).toBe(2100);
  });

  it('quitar() borra la línea', async () => {
    await carrito.poner(1, 1, 1);
    await carrito.quitar(1, 1);
    expect(await db.select().from(cartItems)).toEqual([]);
  });
});
