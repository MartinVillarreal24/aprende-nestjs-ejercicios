import { Injectable } from '@nestjs/common';
import { Prompt } from '@nestjs/mcp';
import { z } from 'zod';

@Injectable()
export class RiegoMcp {
  // Publishes a message template named 'plan-de-riego':
  //  - argument: { planta: text }
  //  - returns the text 'Escribe un plan de riego semanal para: <planta>.'
  @Prompt({
    name: 'plan-de-riego',
    description: 'Pide un plan de riego semanal para una planta.',
    argsSchema: z.object({ planta: z.string() }),
  })
  plan(argumentos: { planta: string }) {
    return `Escribe un plan de riego semanal para: ${argumentos.planta}.`;
  }
}
