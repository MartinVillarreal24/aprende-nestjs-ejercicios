import { Injectable } from '@nestjs/common';
import { WsException } from '@nestjs/websockets';

export interface Mensaje {
  autor: string;
  texto: string;
  hora: number;
}

interface Usuario {
  nombre: string;
  sala: string;
}

const MAXIMO_HISTORIAL = 3;

@Injectable()
export class ChatService {
  private readonly usuarios = new Map<string, Usuario>();
  private readonly historiales = new Map<string, Mensaje[]>();

  unirse(id: string, nombre: string, sala: string): Mensaje[] {
    const repetido = [...this.usuarios.values()].some((u) => u.sala === sala && u.nombre === nombre);
    if (repetido) {
      throw new WsException(`El nombre "${nombre}" ya está en uso en la sala "${sala}"`);
    }
    this.usuarios.set(id, { nombre, sala });
    return this.historial(sala);
  }

  salir(id: string): Usuario | undefined {
    const usuario = this.usuarios.get(id);
    this.usuarios.delete(id);
    return usuario;
  }

  usuario(id: string): Usuario | undefined {
    return this.usuarios.get(id);
  }

  guardar(sala: string, autor: string, texto: string): Mensaje {
    const mensaje: Mensaje = { autor, texto, hora: Date.now() };
    // TODO: remember the message in the history of its room, keeping only the last MAXIMO_HISTORIAL
    // messages (the oldest ones are dropped). this.historiales holds one list per room.
    return mensaje;
  }

  historial(sala: string): Mensaje[] {
    return this.historiales.get(sala) ?? [];
  }
}
