import { Injectable } from '@nestjs/common';
import { Tool } from '@nestjs/mcp';
import { z } from 'zod';

@Injectable()
export class ClimaMcp {
  // Exposes this tool over MCP:
  //  - description: something explaining that it converts degrees Celsius to Fahrenheit
  //  - input: { celsius: number }, with a description on the field
  // Returns text such as '86 °F'.
  @Tool({
    name: 'convertir-temperatura',
    description: 'Convierte grados Celsius a Fahrenheit.',
    inputSchema: z.object({ celsius: z.number().describe('Temperatura en grados Celsius') }),
  })
  convertir(entrada: { celsius: number }) {
    return `${(entrada.celsius * 9) / 5 + 32} °F`;
  }
}
