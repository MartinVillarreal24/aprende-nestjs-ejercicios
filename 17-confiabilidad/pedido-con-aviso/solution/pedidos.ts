import { Inject, Injectable } from '@nestjs/common';
import { Outbox } from '@nestjs/outbox';
import { integer, pgTable, serial, text } from 'drizzle-orm/pg-core';
import type { PgliteDatabase } from 'drizzle-orm/pglite';

export const DB = 'DB';
export type Db = PgliteDatabase;

export const pedidos = pgTable('pedidos', {
  id: serial('id').primaryKey(),
  cliente: text('cliente').notNull(),
  total: integer('total').notNull(),
});

@Injectable()
export class PagosService {
  rechazar = false;

  cobrar(total: number) {
    if (this.rechazar) throw new Error(`tarjeta rechazada (${total})`);
  }
}

@Injectable()
export class PedidosService {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly outbox: Outbox<any>,
    private readonly pagos: PagosService,
  ) {}

  async crear(cliente: string, total: number) {
    const pedido = await this.db.transaction(async (tx) => {
      const [fila] = await tx.insert(pedidos).values({ cliente, total }).returning();
      await this.outbox.add(tx, { topic: 'pedido.creado', key: String(fila.id), payload: fila });
      await this.pagos.cobrar(total);
      return fila;
    });
    this.outbox.notify();
    return pedido;
  }
}
