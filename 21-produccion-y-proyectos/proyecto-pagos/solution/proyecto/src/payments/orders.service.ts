import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq } from 'drizzle-orm';
import type { Database } from '../db/database.js';
import { orders } from '../db/schema.js';
import { PaymentProvider } from './payment-provider.js';

@Injectable()
export class OrdersService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly provider: PaymentProvider,
  ) {}

  async create(userId: number, description: string, amountCents: number) {
    // The order is saved first: if the provider fails, it stays pending and can be retried.
    const [order] = await this.db.insert(orders).values({ userId, description, amountCents }).returning();
    const checkout = await this.provider.createCheckout(amountCents, description);
    const [withPayment] = await this.db
      .update(orders)
      .set({ paymentId: checkout.paymentId })
      .where(eq(orders.id, order.id))
      .returning();
    return { ...withPayment, checkoutUrl: checkout.checkoutUrl };
  }

  // Only the owner sees an order: for anyone else it simply does not exist.
  async findOwned(id: number, userId: number) {
    const [order] = await this.db
      .select()
      .from(orders)
      .where(and(eq(orders.id, id), eq(orders.userId, userId)));
    return order ?? null;
  }
}
