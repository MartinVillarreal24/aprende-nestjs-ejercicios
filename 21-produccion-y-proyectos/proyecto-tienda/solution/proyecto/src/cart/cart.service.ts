import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq } from 'drizzle-orm';
import type { Database } from '../db/database.js';
import { cartItems, products } from '../db/schema.js';

@Injectable()
export class CartService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async get(userId: number) {
    const rows = await this.db
      .select({
        productId: products.id,
        name: products.name,
        priceCents: products.priceCents,
        quantity: cartItems.quantity,
        stock: products.stock,
        active: products.active,
      })
      .from(cartItems)
      .innerJoin(products, eq(products.id, cartItems.productId))
      .where(eq(cartItems.userId, userId))
      .orderBy(cartItems.productId);
    const items = rows.map(({ stock, active, ...item }) => ({
      ...item,
      // The cart does not reserve stock: it only reports if the line can be bought now.
      available: active && stock >= item.quantity,
    }));
    return { items, totalCents: items.reduce((sum, i) => sum + i.priceCents * i.quantity, 0) };
  }

  // PUT is idempotent: repeating it leaves the same quantity, not a bigger one.
  async setItem(userId: number, productId: number, quantity: number) {
    const [product] = await this.db.select().from(products).where(eq(products.id, productId));
    if (!product || !product.active) throw new NotFoundException('Producto no encontrado');
    await this.db
      .insert(cartItems)
      .values({ userId, productId, quantity })
      .onConflictDoUpdate({ target: [cartItems.userId, cartItems.productId], set: { quantity } });
    return this.get(userId);
  }

  async removeItem(userId: number, productId: number) {
    await this.db.delete(cartItems).where(and(eq(cartItems.userId, userId), eq(cartItems.productId, productId)));
  }
}
