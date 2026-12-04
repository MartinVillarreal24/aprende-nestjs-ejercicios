import { Controller } from '@nestjs/common';
import { MessagePattern, Payload, RpcException } from '@nestjs/microservices';

@Controller()
export class CuentaController {
  private saldo = 100;

  /**
   * Withdraws money. When the amount is greater than the balance, fails with an RpcException
   * whose error is the object { codigo: 'SALDO_INSUFICIENTE', saldo: <current balance> }.
   */
  @MessagePattern('retirar')
  retirar(@Payload() monto: number): { saldo: number } {
    if (monto > this.saldo) {
      throw new RpcException({ codigo: 'SALDO_INSUFICIENTE', saldo: this.saldo });
    }
    this.saldo -= monto;
    return { saldo: this.saldo };
  }
}
