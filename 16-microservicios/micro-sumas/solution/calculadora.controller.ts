import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

@Controller()
export class CalculadoraController {
  @MessagePattern({ cmd: 'sumar' })
  sumar(@Payload() numeros: number[]): number {
    return numeros.reduce((total, n) => total + n, 0);
  }

  @MessagePattern({ cmd: 'multiplicar' })
  multiplicar(@Payload() numeros: number[]): number {
    return numeros.reduce((total, n) => total * n, 1);
  }
}
