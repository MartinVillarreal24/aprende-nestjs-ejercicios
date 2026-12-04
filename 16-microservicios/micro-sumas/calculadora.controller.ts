import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

@Controller()
export class CalculadoraController {
  // TODO: answer the pattern { cmd: 'sumar' } with the sum of the numbers received.
  sumar(numeros: number[]): number {
    return 0;
  }

  // TODO: answer the pattern { cmd: 'multiplicar' } with the product of the numbers received.
  multiplicar(numeros: number[]): number {
    return 1;
  }
}
