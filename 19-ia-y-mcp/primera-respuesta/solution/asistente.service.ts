import { Injectable } from '@nestjs/common';
import { AiService } from '@nestjs/ai';

@Injectable()
export class AsistenteService {
  constructor(private readonly ai: AiService) {}

  // Asks the model and returns its text.
  // The instructions are exactly: 'Responde siempre en una frase.'
  async responder(pregunta: string): Promise<string> {
    const resultado = await this.ai.generateText({
      instructions: 'Responde siempre en una frase.',
      prompt: pregunta,
    });
    return resultado.text;
  }
}
