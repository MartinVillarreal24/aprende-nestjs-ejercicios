import { Injectable } from '@nestjs/common';
import { AgentFunction } from '@nestjs/ai';
import { Tool } from '@nestjs/mcp';
import { z } from 'zod';

// Este método ya lo puede llamar un modelo de tu aplicación (@AgentFunction).
// Haz que también lo puedan llamar clientes MCP, con el mismo nombre,
// la misma descripción y el mismo esquema.
@Injectable()
export class SaludosTools {
  @Tool({
    name: 'saludar',
    description: 'Saluda a una persona por su nombre.',
    inputSchema: z.object({ nombre: z.string() }),
  })
  @AgentFunction({
    name: 'saludar',
    description: 'Saluda a una persona por su nombre.',
    inputSchema: z.object({ nombre: z.string() }),
  })
  saludar({ nombre }: { nombre: string }) {
    return `Hola, ${nombre}`;
  }
}
