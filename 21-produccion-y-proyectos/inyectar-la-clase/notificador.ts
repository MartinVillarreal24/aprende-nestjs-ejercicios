import { Injectable, Module } from '@nestjs/common';

// Everything the fake mailer "sent", so the test can read it.
export const enviados: string[] = [];

export interface Correo {
  enviar(destino: string): void;
}

@Injectable()
export class CorreoFalso implements Correo {
  enviar(destino: string) {
    enviados.push(destino);
  }
}

// Exercise: the application does not start ("Nest can't resolve dependencies of the
// NotificadorService (?)"). An interface does not exist at runtime, so Nest cannot use it
// to find what to inject. Give the dependency a token (a Symbol is fine), export it,
// register CorreoFalso under that token and inject it with @Inject().
@Injectable()
export class NotificadorService {
  constructor(private readonly correo: Correo) {}

  avisar(destino: string) {
    this.correo.enviar(destino);
  }
}

@Module({
  providers: [NotificadorService, CorreoFalso],
})
export class AppModule {}
