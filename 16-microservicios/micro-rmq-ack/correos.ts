import { Controller, Injectable } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';

@Injectable()
export class Enviador {
  async enviar(destino: string): Promise<void> {
    // Pretend this calls a mail server.
  }
}

@Controller()
export class CorreosController {
  constructor(private readonly enviador: Enviador) {}

  /**
   * TODO: acknowledge the message with channel.ack(message) only after the mail was sent.
   * If sending fails, reject it WITHOUT requeue (channel.nack(message, false, false)) and do not
   * throw: the broker will move it to the dead-letter queue.
   */
  @EventPattern<string>('correo.enviar')
  async enviar(@Payload() destino: string, @Ctx() contexto: RmqContext): Promise<void> {
    await this.enviador.enviar(destino);
  }
}
