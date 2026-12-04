import { Injectable } from '@nestjs/common';
import { AgentFunction, AiService } from '@nestjs/ai';
import { z } from 'zod';

@Injectable()
export class RelojTools {
  @AgentFunction({ name: 'hora', description: 'Devuelve la hora actual.', inputSchema: z.object({}) })
  hora() {
    return { hora: '10:00' };
  }
}

@Injectable()
export class AgenteService {
  constructor(private readonly ai: AiService) {}

  // El agente nunca debe dar más de 3 pasos (llamadas al modelo) por pregunta.
  async preguntar(pregunta: string) {
    const resultado = await this.ai.generateText({
      prompt: pregunta,
      tools: ['hora'],
      maxSteps: 3,
    });
    return { texto: resultado.text, pasos: resultado.steps.length, motivo: resultado.finishReason };
  }
}
