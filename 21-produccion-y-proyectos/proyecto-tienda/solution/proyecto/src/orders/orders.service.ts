import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, desc, eq, gte, sql } from 'drizzle-orm';
import type { Database } from '../db/database.js';
import { cartItems, orderItems, orders, products } from '../db/schema.js';

@Injectable()
export class OrdersService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async checkout(userId: number) {
    return this.db.transaction(async (tx) => {
      // Taking the cart out first means a double click finds it empty.
      const lines = await tx.delete(cartItems).where(eq(cartItems.userId, userId)).returning();
      if (lines.length === 0) throw new BadRequestException('El carrito está vacío');

      const bought: { productId: number; name: string; unitPriceCents: number; quantity: number }[] = [];
      // Same order for everybody: two carts sharing products never wait for each other in a circle.
      for (const line of lines.sort((a, b) => a.productId - b.productId)) {
        // Check and take the stock in ONE statement; reading first and writing later would race.
        const [product] = await tx
          .update(products)
          .set({ stock: sql`${products.stock} - ${line.quantity}` })
          .where(and(eq(products.id, line.productId), eq(products.active, true), gte(products.stock, line.quantity)))
          .returning();
        if (!product) throw new ConflictException(`No hay stock suficiente del producto ${line.productId}`);
        bought.push({
          productId: product.id,
          name: product.name,
          unitPriceCents: product.priceCents,
          quantity: line.quantity,
        });
      }

      const totalCents = bought.reduce((sum, b) => sum + b.unitPriceCents * b.quantity, 0);
      const [order] = await tx.insert(orders).values({ userId, totalCents }).returning();
      await tx.insert(orderItems).values(bought.map((b) => ({ ...b, orderId: order.id })));
      return { ...order, items: bought };
    });
  }

  async list(userId: number) {
    const rows = await this.db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.id));
    return Promise.all(rows.map((order) => this.withItems(order)));
  }

  async get(userId: number, id: number) {
    const [order] = await this.db.select().from(orders).where(and(eq(orders.id, id), eq(orders.userId, userId)));
    // Somebody else's order looks exactly like one that does not exist.
    if (!order) throw new NotFoundException('Pedido no encontrado');
    return this.withItems(order);
  }

  async cancel(userId: number, id: number) {
    return this.db.transaction(async (tx) => {
      // One conditional statement: if a shipment arrives at the same time, only one of them finds `placed`.
      const [order] = await tx
        .update(orders)
        .set({ status: 'cancelled' })
        .where(and(eq(orders.id, id), eq(orders.userId, userId), eq(orders.status, 'placed')))
        .returning();
      if (!order) return this.explainFailure(tx, id, userId);
      const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, id));
      for (const item of items) {
        await tx
          .update(products)
          .set({ stock: sql`${products.stock} + ${item.quantity}` })
          .where(eq(products.id, item.productId));
      }
      return { ...order, items };
    });
  }

  async ship(id: number) {
    const [order] = await this.db
      .update(orders)
      .set({ status: 'shipped' })
      .where(and(eq(orders.id, id), eq(orders.status, 'placed')))
      .returning();
    if (!order) return this.explainFailure(this.db, id);
    return this.withItems(order);
  }

  private async withItems(order: typeof orders.$inferSelect) {
    const items = await this.db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
    return { ...order, items };
  }

  // The update found nothing: either the order is not there (for this person) or it is not `placed`.
  private async explainFailure(db: Pick<Database, 'select'>, id: number, userId?: number): Promise<never> {
    const [order] = await db
      .select()
      .from(orders)
      .where(userId === undefined ? eq(orders.id, id) : and(eq(orders.id, id), eq(orders.userId, userId)));
    if (!order) throw new NotFoundException('Pedido no encontrado');
    throw new ConflictException(`El pedido ya está ${order.status}`);
  }
}
