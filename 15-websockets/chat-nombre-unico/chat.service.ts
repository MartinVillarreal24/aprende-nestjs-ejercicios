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
    // TODO: if another user of the same room already has this name, throw a WsException whose message is
    // `El nombre "<nombre>" ya está en uso en la sala "<sala>"`. The same name is fine in a different room.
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
    const historial = [...this.historial(sala), mensaje];
    this.historiales.set(sala, historial.slice(-MAXIMO_HISTORIAL));
    return mensaje;
  }

  historial(sala: string): Mensaje[] {
    return this.historiales.get(sala) ?? [];
  }
}
