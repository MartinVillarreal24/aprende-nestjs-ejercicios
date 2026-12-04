import { Injectable } from '@nestjs/common';
import { AgentFunction } from '@nestjs/ai';
import { z } from 'zod';

const catalogo = new Map([
  ['helecho', { nombre: 'Helecho', precio: 12 }],
  ['cactus', { nombre: 'Cactus', precio: 8 }],
]);

// Expón este método como herramienta del modelo:
//  - nombre de la herramienta: 'buscar-producto'
//  - una descripción que explique qué hace
//  - entrada: un objeto con `nombre` (texto), con una descripción para el campo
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
