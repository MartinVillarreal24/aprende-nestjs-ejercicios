import { Injectable } from '@nestjs/common';
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter';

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
    this.eventos.emit('usuario.registrado', new UsuarioRegistradoEvent(nombre, email));
    return usuario;
  }
}

@Injectable()
export class BienvenidaOyente {
  bienvenidos: string[] = [];

  @OnEvent('usuario.registrado')
  alRegistrarse(evento: UsuarioRegistradoEvent) {
    this.bienvenidos.push(evento.nombre);
  }
}
