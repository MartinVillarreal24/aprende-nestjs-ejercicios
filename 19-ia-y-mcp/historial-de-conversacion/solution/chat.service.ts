import { Injectable } from '@nestjs/common';
import { AiService } from '@nestjs/ai';
import type { ModelMessage } from 'ai';

@Injectable()
export class ChatService {
  private readonly conversaciones = new Map<string, ModelMessage[]>();

  constructor(private readonly ai: AiService) {}

  // Responde al mensaje de una conversación recordando lo anterior.
  //  1. Añade el mensaje del usuario al historial de `id`.
  //  2. Llama al modelo con `messages` (el historial completo).
  //  3. Guarda en el historial lo que el modelo añadió (`responseMessages`).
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
