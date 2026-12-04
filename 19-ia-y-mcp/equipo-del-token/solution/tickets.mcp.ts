import { Injectable } from '@nestjs/common';
import { Tool, type McpContext } from '@nestjs/mcp';
import { z } from 'zod';

interface Ticket {
  id: number;
  equipo: string;
  asunto: string;
}

const tickets: Ticket[] = [
  { id: 1001, equipo: 'facturacion', asunto: 'Cobro duplicado' },
  { id: 1002, equipo: 'envios', asunto: 'Paquete retrasado' },
  { id: 1003, equipo: 'facturacion', asunto: 'Factura sin IVA' },
];

@Injectable()
export class TicketsMcp {
  // Devuelve solo los tickets del equipo de quien llama.
  // El equipo viene en el token verificado: `ctx.authInfo?.extra?.equipo`.
  // Nunca lo aceptes como argumento: el modelo podría pedir el de otro equipo.
  @Tool({
    name: 'buscar-tickets',
    description: 'Busca tickets de tu equipo por una palabra del asunto.',
    inputSchema: z.object({ texto: z.string() }),
  })
  buscar({ texto }: { texto: string }, ctx: McpContext) {
    const equipo = ctx.authInfo?.extra?.equipo;
    return tickets.filter((t) => t.equipo === equipo && t.asunto.toLowerCase().includes(texto.toLowerCase()));
  }
}
