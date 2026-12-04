import { Injectable } from '@nestjs/common';
import type { ModelMessage } from 'ai';

const MAXIMO_DE_TOKENS = 40;
// A rough estimate: about 4 characters per token.
const estimar = (mensaje: ModelMessage) => Math.ceil(JSON.stringify(mensaje.content).length / 4);

@Injectable()
export class HistorialService {
  private readonly mensajes = new Map<string, ModelMessage[]>();

  guardar(id: string, nuevos: ModelMessage[]): void {
    this.mensajes.set(id, [...(this.mensajes.get(id) ?? []), ...nuevos]);
  }

  // Devuelve los mensajes más recientes que caben en MAXIMO_DE_TOKENS
  // (suma de `estimar` de cada uno), en su orden original, y siempre
  // empezando por un mensaje de rol 'user': si el recorte deja un mensaje
  // de otro rol al principio, descártalo hasta llegar a uno de usuario.
  historial(id: string): ModelMessage[] {
    const todos = this.mensajes.get(id) ?? [];
    let gastados = 0;
    let desde = todos.length;
    while (desde > 0 && gastados + estimar(todos[desde - 1]!) <= MAXIMO_DE_TOKENS) {
      desde -= 1;
      gastados += estimar(todos[desde]!);
    }
    while (desde < todos.length && todos[desde]!.role !== 'user') desde += 1;
    return todos.slice(desde);
  }
}
