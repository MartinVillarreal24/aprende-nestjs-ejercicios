import { Injectable } from '@nestjs/common';
import { AgentFunction, type AgentFunctionContext } from '@nestjs/ai';
import { z } from 'zod';

interface Pedido {
  id: string;
  usuario: string;
  estado: string;
}

const pedidos: Pedido[] = [
  { id: 'p1', usuario: 'ana', estado: 'enviado' },
  { id: 'p2', usuario: 'luis', estado: 'preparando' },
  { id: 'p3', usuario: 'ana', estado: 'preparando' },
];

@Injectable()
export class PedidosTools {
  // Returns only the orders of whoever calls the tool.
  // The user's name is in `ctx.user.nombre`; never ask for it as a model argument.
  @AgentFunction({
    name: 'mis-pedidos',
    description: 'Lista los pedidos de la persona con la que hablas.',
    inputSchema: z.object({}),
  })
  misPedidos(entrada: Record<string, never>, ctx: AgentFunctionContext) {
    const usuario = (ctx.user as { nombre: string }).nombre;
    return pedidos.filter((pedido) => pedido.usuario === usuario);
  }
}
