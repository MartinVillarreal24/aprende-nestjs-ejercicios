import { Controller, Injectable } from '@nestjs/common';
import { KafkaRetriableException, MessagePattern, Payload, RpcException } from '@nestjs/microservices';

export class PasarelaCaida extends Error {}
export class TarjetaRechazada extends Error {}

@Injectable()
export class Pasarela {
  async cobrar(importe: number): Promise<string> {
    return `cobro-${importe}`;
  }
}

@Controller()
export class CobrosController {
  constructor(private readonly pasarela: Pasarela) {}

  /**
   * Charges a card. A failure of the payment gateway is temporary and the message must be
   * delivered again, so it has to become a KafkaRetriableException. A rejected card is a business
   * answer: reply with an RpcException with the object { codigo: 'TARJETA_RECHAZADA' }.
   * TODO: translate PasarelaCaida and TarjetaRechazada; any other error must go on untouched.
   */
  @MessagePattern('cobro.hacer')
  async cobrar(@Payload() importe: number): Promise<string> {
    return this.pasarela.cobrar(importe);
  }
}
