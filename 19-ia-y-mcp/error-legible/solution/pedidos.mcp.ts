import { Injectable, NotFoundException } from '@nestjs/common';
import { Tool } from '@nestjs/mcp';
import { z } from 'zod';

const pedidos = new Map([['p1', 'enviado']]);

@Injectable()
export class PedidosMcp {
  // Si el pedido no existe, el modelo debe leer el mensaje 'No existe el pedido <id>'
  // para poder corregirse. Lanza una excepción HTTP de Nest (no un Error genérico):
  // el módulo solo muestra al cliente los mensajes de las HttpException.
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
