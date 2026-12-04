import { Body, Controller, Injectable, Post } from '@nestjs/common';
import { Idempotent } from '@nestjs/idempotency';
import type { IdempotencyModuleOptions } from '@nestjs/idempotency';

// Options for IdempotencyModule.forRoot(). The spec imports them from here.
export const opcionesIdempotencia: IdempotencyModuleOptions = {
  // TODO: dos usuarios distintos pueden elegir la misma clave sin pisarse.
  // Usa `scope` para que la clave dependa también de la cabecera `x-usuario`.
};

@Injectable()
export class PedidosService {
  pedidos: { usuario: string; producto: string }[] = [];
}

@Controller('pedidos')
export class PedidosController {
  constructor(private readonly servicio: PedidosService) {}

  @Post()
  @Idempotent({ required: true })
  crear(@Body() cuerpo: { usuario: string; producto: string }) {
    this.servicio.pedidos.push(cuerpo);
    return { n: this.servicio.pedidos.length };
  }
}
