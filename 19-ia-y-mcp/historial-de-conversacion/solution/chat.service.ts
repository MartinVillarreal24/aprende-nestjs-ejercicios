import { Injectable } from '@nestjs/common';
import { AiService } from '@nestjs/ai';
import type { ModelMessage } from 'ai';

@Injectable()
export class ChatService {
  private readonly conversaciones = new Map<string, ModelMessage[]>();

  constructor(private readonly ai: AiService) {}

  // Answers a conversation's message, remembering what came before.
  //  1. Adds the user's message to the history of `id`.
  //  2. Calls the model with `messages` (the full history).
  //  3. Saves to the history what the model added (`responseMessages`).
  async enviar(id: string, texto: string): Promise<string> {
    const mensajes = [...this.historial(id), { role: 'user' as const, content: texto }];
    const resultado = await this.ai.generateText({ messages: mensajes });
    this.conversaciones.set(id, [...mensajes, ...resultado.responseMessages]);
    return resultado.text;
  }

  historial(id: string): ModelMessage[] {
    return this.conversaciones.get(id) ?? [];
  }
}
