import { Injectable, NotFoundException } from '@nestjs/common';
import { Tool } from '@nestjs/mcp';
import { z } from 'zod';

const pedidos = new Map([['p1', 'enviado']]);

@Injectable()
export class PedidosMcp {
  // If the order does not exist, the model must read the message 'No existe el pedido <id>'
  // so it can correct itself. It throws a Nest HTTP exception (not a generic Error):
  // the module only shows the client the messages of HttpExceptions.
  @Tool({
    name: 'estado-del-pedido',
    description: 'Estado de un pedido por su id.',
    inputSchema: z.object({ id: z.string() }),
  })
  estado({ id }: { id: string }) {
    const estado = pedidos.get(id);
    if (!estado) throw new NotFoundException(`No existe el pedido ${id}`);
    return estado;
  }
}
