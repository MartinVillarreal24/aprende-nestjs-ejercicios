import { Injectable } from '@nestjs/common';
import { AiService } from '@nestjs/ai';

@Injectable()
export class AsistenteService {
  constructor(private readonly ai: AiService) {}

  // Pregunta al modelo y devuelve su texto.
  // Las instrucciones deben ser exactamente: 'Responde siempre en una frase.'
  async responder(pregunta: string): Promise<string> {
    // TODO: llama a this.ai.generateText() con `instructions` y `prompt`.
    return '';
  }
}
