import { Injectable } from '@nestjs/common';
import { AgentFunction } from '@nestjs/ai';
import { z } from 'zod';

const existencias = new Map([['helecho', 10]]);

@Injectable()
export class InventarioTools {
  @AgentFunction({
    name: 'ver-existencias',
    description: 'Cuántas unidades quedan de un producto.',
    inputSchema: z.object({ producto: z.string() }),
  })
  ver({ producto }: { producto: string }) {
    return { producto, unidades: existencias.get(producto) ?? 0 };
  }

  // Solo quien tenga el permiso 'inventario:escribir' debe poder llamar a esta herramienta.
  @AgentFunction({
    name: 'descontar-existencias',
    description: 'Resta unidades del inventario de un producto.',
    inputSchema: z.object({ producto: z.string(), unidades: z.number().int().positive() }),
    scopes: ['inventario:escribir'],
  })
  descontar({ producto, unidades }: { producto: string; unidades: number }) {
    const quedan = (existencias.get(producto) ?? 0) - unidades;
    existencias.set(producto, quedan);
    return { producto, unidades: quedan };
  }
}
