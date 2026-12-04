import { ConflictException, Injectable } from '@nestjs/common';

@Injectable()
export class ConversacionesService {
  private readonly respondiendo = new Set<string>();

  // Reclama una conversación para responderla: solo puede haber una respuesta
  // en curso por conversación. Si ya hay una, lanza ConflictException con el
  // mensaje 'Ya hay una respuesta en curso'.
  reclamar(id: string): void {
    // TODO
  }

  // Libera la conversación para que pueda recibir otro mensaje.
  liberar(id: string): void {
    // TODO
  }
}
