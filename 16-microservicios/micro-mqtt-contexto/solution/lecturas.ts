import { Controller } from '@nestjs/common';
import { Ctx, EventPattern, MqttContext, Payload } from '@nestjs/microservices';

export interface Lectura {
  sala: string;
  magnitud: string;
  valor: number;
  qos: number;
}

@Controller()
export class LecturasController {
  readonly lecturas: Lectura[] = [];

  /**
   * The topic looks like 'sensores/<sala>/<magnitud>', for example 'sensores/cocina/temperatura'.
   * Pushes { sala, magnitud, valor, qos } to this.lecturas, where sala and magnitud come from the
   * topic (ctx.getTopic()), valor is the payload and qos comes from the MQTT packet (ctx.getPacket().qos).
   */
  @EventPattern<string>('sensores/+/+')
  recibir(@Payload() valor: number, @Ctx() ctx: MqttContext): void {
    const [, sala, magnitud] = ctx.getTopic().split('/');
    this.lecturas.push({ sala, magnitud, valor, qos: ctx.getPacket().qos });
  }
}
