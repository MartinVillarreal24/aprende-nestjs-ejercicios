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
  // Returns only the tickets of the caller's team.
  // The team comes in the verified token: `ctx.authInfo?.extra?.equipo`.
  // Never accept it as an argument: the model could ask for another team's.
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
