import { ConflictException, Injectable } from '@nestjs/common';

@Injectable()
export class ConversacionesService {
  private readonly respondiendo = new Set<string>();

  // Claims a conversation in order to answer it: there can only be one answer
  // in progress per conversation. If there already is one, it throws ConflictException with the
  // message 'Ya hay una respuesta en curso'.
  reclamar(id: string): void {
    if (this.respondiendo.has(id)) throw new ConflictException('Ya hay una respuesta en curso');
    this.respondiendo.add(id);
  }

  // Releases the conversation so it can receive another message.
  liberar(id: string): void {
    this.respondiendo.delete(id);
  }
}
