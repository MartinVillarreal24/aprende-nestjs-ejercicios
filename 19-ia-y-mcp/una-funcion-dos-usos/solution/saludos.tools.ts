import { Injectable } from '@nestjs/common';
import { AgentFunction } from '@nestjs/ai';
import { Tool } from '@nestjs/mcp';
import { z } from 'zod';

// A model in your application can already call this method (@AgentFunction).
// MCP clients can also call it, with the same name,
// the same description and the same schema.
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
