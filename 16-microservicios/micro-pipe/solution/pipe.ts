import { Controller, Injectable, type PipeTransform } from '@nestjs/common';
import { MessagePattern, Payload, RpcException } from '@nestjs/microservices';

/**
 * Accepts only positive integers. For anything else (a text, a decimal, zero, a negative number)
 * throws an RpcException whose error is { codigo: 'DATO_INVALIDO', recibido: <the value received> }.
 */
@Injectable()
export class EnteroPositivoPipe implements PipeTransform<unknown, number> {
  transform(valor: unknown): number {
    if (typeof valor !== 'number' || !Number.isInteger(valor) || valor <= 0) {
      throw new RpcException({ codigo: 'DATO_INVALIDO', recibido: valor });
    }
    return valor;
  }
}

@Controller()
export class DobleController {
  @MessagePattern('doble')
  doble(@Payload(EnteroPositivoPipe) n: number): number {
    return n * 2;
  }
}
