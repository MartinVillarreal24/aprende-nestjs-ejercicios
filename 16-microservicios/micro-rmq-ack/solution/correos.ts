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
   * Acknowledges the message with channel.ack(message) only after the mail was sent.
   * If sending fails, rejects it WITHOUT requeue (channel.nack(message, false, false)) and does not
   * throw: the broker moves it to the dead-letter queue.
   */
  @EventPattern<string>('correo.enviar')
  async enviar(@Payload() destino: string, @Ctx() contexto: RmqContext): Promise<void> {
    const canal = contexto.getChannelRef();
    const mensaje = contexto.getMessage();
    try {
      await this.enviador.enviar(destino);
      canal.ack(mensaje);
    } catch {
      canal.nack(mensaje, false, false);
    }
  }
}
