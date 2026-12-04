import { Injectable } from '@nestjs/common';
import { AiService } from '@nestjs/ai';

export interface Respuesta {
  texto: string;
  tokens: number;
}

@Injectable()
export class InformeService {
  constructor(private readonly ai: AiService) {}

  // Devuelve el texto del modelo y los tokens totales que costó la llamada.
  async responder(pregunta: string): Promise<Respuesta> {
    const resultado = await this.ai.generateText({ prompt: pregunta });
    return { texto: resultado.text, tokens: resultado.usage.totalTokens };
  }
}
