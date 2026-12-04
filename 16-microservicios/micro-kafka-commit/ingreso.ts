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
   * TODO: after storing the order, commit the NEXT offset to read: the offset of this message plus one,
   * as a string, with consumer.commitOffsets([{ topic, partition, offset }]).
   * The consumer, topic and partition come from the context; the offset from ctx.getMessage().offset.
   * If storing fails, do not commit anything (and let the error go).
   */
  @EventPattern<string>('pedidos.nuevos')
  async ingresar(@Payload() pedido: string, @Ctx() ctx: KafkaContext): Promise<void> {
    await this.almacen.guardar(pedido);
  }
}
