import { Inject, Injectable, Module } from '@nestjs/common';

export interface Notificador {
  avisar(texto: string): string;
}

export const NOTIFICADOR = Symbol('NOTIFICADOR');

@Injectable()
export class NotificadorConsola implements Notificador {
  avisar(texto: string): string {
    return `[aviso] ${texto}`;
  }
}

@Injectable()
export class PedidosService {
  // Exercise: an interface does not exist at runtime, so Nest cannot use it to
  // find the dependency. Ask for it through the NOTIFICADOR token.
  constructor(@Inject(NOTIFICADOR) private readonly notificador: Notificador) {}

  confirmar(): string {
    return this.notificador.avisar('pedido confirmado');
  }
}

// Exercise: register NotificadorConsola under the NOTIFICADOR token.
@Module({
  providers: [PedidosService, { provide: NOTIFICADOR, useClass: NotificadorConsola }],
})
export class PedidosModule {}
