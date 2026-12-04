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

  // Esta herramienta modifica datos: solo debe poder llamarla quien tenga el
  // permiso (scope) 'jardin:escribir'.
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
