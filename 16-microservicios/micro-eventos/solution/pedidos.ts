import { Controller, Injectable } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';

export interface PedidoCreado {
  id: number;
  total: number;
}

@Injectable()
export class Registro {
  pedidos: number[] = [];
  facturado = 0;
}

@Controller()
export class PedidosController {
  constructor(private readonly registro: Registro) {}

  @EventPattern('pedido.creado')
  guardar(@Payload() pedido: PedidoCreado): void {
    this.registro.pedidos.push(pedido.id);
  }

  @EventPattern('pedido.creado')
  facturar(@Payload() pedido: PedidoCreado): void {
    this.registro.facturado += pedido.total;
  }
}
