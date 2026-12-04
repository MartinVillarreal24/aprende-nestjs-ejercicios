import { Injectable } from '@nestjs/common';
import { AiService } from '@nestjs/ai';

@Injectable()
export class AsistenteService {
  constructor(private readonly ai: AiService) {}

  // Pregunta al modelo y devuelve su texto.
  // Las instrucciones deben ser exactamente: 'Responde siempre en una frase.'
  async responder(pregunta: string): Promise<string> {
    const resultado = await this.ai.generateText({
      instructions: 'Responde siempre en una frase.',
      prompt: pregunta,
    });
    return resultado.text;
  }
}
