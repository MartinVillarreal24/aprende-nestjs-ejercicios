import { Injectable } from '@nestjs/common';
import { Tool } from '@nestjs/mcp';
import { z } from 'zod';

const plantas = ['helecho', 'cactus'];

@Injectable()
export class JardinMcp {
  @Tool({
    name: 'listar-plantas',
    description: 'Lista las plantas del jardín.',
    inputSchema: z.object({}),
    scopes: ['jardin:leer'],
  })
  listar() {
    return plantas;
  }

  // This tool modifies data: only whoever has the
  // 'jardin:escribir' permission (scope) can call it.
  @Tool({
    name: 'plantar',
    description: 'Añade una planta al jardín.',
    inputSchema: z.object({ nombre: z.string() }),
    scopes: ['jardin:escribir'],
  })
  plantar({ nombre }: { nombre: string }) {
    plantas.push(nombre);
    return `Plantado: ${nombre}`;
  }
}
