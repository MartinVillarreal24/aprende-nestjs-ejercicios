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

  // The agent never takes more than 3 steps (model calls) per question.
  async preguntar(pregunta: string) {
    const resultado = await this.ai.generateText({
      prompt: pregunta,
      tools: ['hora'],
      maxSteps: 3,
    });
    return { texto: resultado.text, pasos: resultado.steps.length, motivo: resultado.finishReason };
  }
}
