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
  // Devuelve solo los pedidos de quien llama a la herramienta.
  // El nombre del usuario está en `ctx.user.nombre`; nunca lo pidas como argumento del modelo.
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
