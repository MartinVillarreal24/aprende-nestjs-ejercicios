import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';

export class UsuarioRegistradoEvent {
  constructor(
    readonly nombre: string,
    readonly email: string,
  ) {}
}

@Injectable()
export class UsuariosService {
  private siguiente = 1;

  constructor(private readonly eventos: EventEmitter2) {}

  registrar(nombre: string, email: string) {
    const usuario = { id: this.siguiente++, nombre, email };
    // TODO: avisa al resto de la aplicación de que hay un usuario nuevo.
    // Emite el evento 'usuario.registrado' con un UsuarioRegistradoEvent.
    return usuario;
  }
}

@Injectable()
export class BienvenidaOyente {
  bienvenidos: string[] = [];

  // TODO: haz que este método se ejecute cada vez que se emita 'usuario.registrado'.
  alRegistrarse(evento: UsuarioRegistradoEvent) {
    this.bienvenidos.push(evento.nombre);
  }
}
