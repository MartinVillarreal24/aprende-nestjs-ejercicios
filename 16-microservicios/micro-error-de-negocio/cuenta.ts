import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

@Controller()
export class CuentaController {
  private saldo = 100;

  /**
   * Withdraws money. TODO: when the amount is greater than the balance, fail with an RpcException
   * whose error is the object { codigo: 'SALDO_INSUFICIENTE', saldo: <current balance> }.
   */
  @MessagePattern('retirar')
  retirar(@Payload() monto: number): { saldo: number } {
    this.saldo -= monto;
    return { saldo: this.saldo };
  }
}
