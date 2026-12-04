import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq } from 'drizzle-orm';
import type { Database } from '../db/database.js';
import { orders, processedEvents } from '../db/schema.js';

export interface PaymentEvent {
  type: 'payment.succeeded' | 'payment.failed';
  paymentId: string;
  amountCents: number;
}

@Injectable()
export class WebhooksService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async handle(eventId: string, event: PaymentEvent) {
    await this.db.transaction(async (tx) => {
      // Recording the event id and changing the order are one unit: both happen or neither.
      const [fresh] = await tx
        .insert(processedEvents)
        .values({ eventId, type: event.type })
        .onConflictDoNothing()
        .returning();
      if (!fresh) return; // already handled: answering 2xx makes the sender stop retrying

      const status = event.type === 'payment.succeeded' ? 'paid' : 'failed';
      // The WHERE clause is the state machine: only a pending order, with this amount, moves.
      await tx
        .update(orders)
        .set({ status })
        .where(
          and(eq(orders.paymentId, event.paymentId), eq(orders.amountCents, event.amountCents), eq(orders.status, 'pending')),
        );
    });
  }
}
