import { Controller, Injectable, type PipeTransform } from '@nestjs/common';
import { MessagePattern, Payload, RpcException } from '@nestjs/microservices';

/**
 * Accepts only positive integers. TODO: for anything else (a text, a decimal, zero, a negative number)
 * throw an RpcException whose error is { codigo: 'DATO_INVALIDO', recibido: <the value received> }.
 */
@Injectable()
export class EnteroPositivoPipe implements PipeTransform<unknown, number> {
  transform(valor: unknown): number {
    return valor as number;
  }
}

@Controller()
export class DobleController {
  @MessagePattern('doble')
  doble(@Payload(EnteroPositivoPipe) n: number): number {
    return n * 2;
  }
}
