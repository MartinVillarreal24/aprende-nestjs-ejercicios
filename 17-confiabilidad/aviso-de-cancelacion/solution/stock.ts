import { Inject, Injectable } from '@nestjs/common';
import { OnOutboxMessage } from '@nestjs/outbox';
import { eq, sql } from 'drizzle-orm';
import { integer, pgTable, text } from 'drizzle-orm/pg-core';
import type { PgliteDatabase } from 'drizzle-orm/pglite';

export const DB = 'DB';

export const stock = pgTable('stock', {
  producto: text('producto').primaryKey(),
  unidades: integer('unidades').notNull(),
});

@Injectable()
export class StockOyente {
  constructor(@Inject(DB) private readonly db: PgliteDatabase) {}

  @OnOutboxMessage('pedido.cancelado', { consumer: 'stock' })
  async devolver(carga: { producto: string; unidades: number }) {
    await this.db
      .update(stock)
      .set({ unidades: sql`${stock.unidades} + ${carga.unidades}` })
      .where(eq(stock.producto, carga.producto));
  }
}
