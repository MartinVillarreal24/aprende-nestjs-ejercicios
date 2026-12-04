import { Controller, Injectable } from '@nestjs/common';
import { Ctx, EventPattern, KafkaContext, Payload } from '@nestjs/microservices';

@Injectable()
export class Almacen {
  readonly guardados: string[] = [];

  async guardar(pedido: string): Promise<void> {
    this.guardados.push(pedido);
  }
}

@Controller()
export class IngresoController {
  constructor(private readonly almacen: Almacen) {}

  /**
   * The consumer runs with autoCommit: false, so this handler commits its own offsets.
   * After storing the order, commits the NEXT offset to read: the offset of this message plus one,
   * as a string, with consumer.commitOffsets([{ topic, partition, offset }]).
   * The consumer, topic and partition come from the context; the offset from ctx.getMessage().offset.
   * If storing fails, nothing is committed (and the error goes on).
   */
  @EventPattern<string>('pedidos.nuevos')
  async ingresar(@Payload() pedido: string, @Ctx() ctx: KafkaContext): Promise<void> {
    await this.almacen.guardar(pedido);
    const { offset } = ctx.getMessage();
    await ctx.getConsumer().commitOffsets([
      { topic: ctx.getTopic(), partition: ctx.getPartition(), offset: (Number(offset) + 1).toString() },
    ]);
  }
}
