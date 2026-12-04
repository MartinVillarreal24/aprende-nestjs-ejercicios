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

  // TODO: guardar el pedido, apuntar el aviso 'pedido.creado' y cobrar deben ocurrir en UNA sola
  // transacción: o pasa todo o no pasa nada. El aviso lleva como `key` el id del pedido
  // (como texto) y como `payload` la fila del pedido.
  async crear(cliente: string, total: number) {
    const [pedido] = await this.db.insert(pedidos).values({ cliente, total }).returning();
    await this.db.transaction(async (tx) => {
      await this.outbox.add(tx, { topic: 'pedido.creado', key: String(pedido.id), payload: pedido });
    });
    await this.pagos.cobrar(total);
    this.outbox.notify();
    return pedido;
  }
}
