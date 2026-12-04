import { Injectable } from '@nestjs/common';
import { AgentFunction } from '@nestjs/ai';
import { z } from 'zod';

const catalogo = new Map([
  ['helecho', { nombre: 'Helecho', precio: 12 }],
  ['cactus', { nombre: 'Cactus', precio: 8 }],
]);

// Exposes this method as a tool for the model:
//  - tool name: 'buscar-producto'
//  - a description that explains what it does
//  - input: an object with `nombre` (text), with a description for the field
@Injectable()
export class CatalogoTools {
  @AgentFunction({
    name: 'buscar-producto',
    description: 'Busca un producto del vivero por su nombre y devuelve su precio.',
    inputSchema: z.object({ nombre: z.string().describe('Nombre del producto, por ejemplo helecho') }),
  })
  buscar(entrada: { nombre: string }) {
    return catalogo.get(entrada.nombre?.toLowerCase()) ?? null;
  }
}
