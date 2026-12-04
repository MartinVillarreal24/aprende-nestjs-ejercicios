import { Inject, Injectable, Module } from '@nestjs/common';

// Everything the fake mailer "sent", so the test can read it.
export const enviados: string[] = [];

export interface Correo {
  enviar(destino: string): void;
}

export const CORREO = Symbol('CORREO');

@Injectable()
export class CorreoFalso implements Correo {
  enviar(destino: string) {
    enviados.push(destino);
  }
}

@Injectable()
export class NotificadorService {
  constructor(@Inject(CORREO) private readonly correo: Correo) {}

  avisar(destino: string) {
    this.correo.enviar(destino);
  }
}

@Module({
  providers: [NotificadorService, { provide: CORREO, useClass: CorreoFalso }],
})
export class AppModule {}
