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

  // TODO: listen to the event 'pedido.creado' twice:
  // one handler pushes the order id into this.registro.pedidos,
  // another adds the total to this.registro.facturado.
}
