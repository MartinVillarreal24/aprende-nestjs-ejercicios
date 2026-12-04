import { Injectable } from '@nestjs/common';
import { OnOutboxMessage, type OutboxModuleOptions } from '@nestjs/outbox';

// Options of the outbox the spec builds: OutboxModule.forRoot({ ...opcionesDeLaBandeja }).
export const opcionesDeLaBandeja: OutboxModuleOptions = {
  // TODO: hoy el relevo se rinde al primer fallo. Haz que pruebe hasta 3 veces en total,
  // esperando 10 ms entre intentos (espera fija, sin jitter).
  retry: false,
};

@Injectable()
export class CorreoOyente {
  intentos = 0;
  fallosPendientes = 0;
  enviados: string[] = [];

  @OnOutboxMessage('correo.enviar', { consumer: 'correo' })
  enviar(carga: { para: string }) {
    this.intentos++;
    if (this.fallosPendientes > 0) {
      this.fallosPendientes--;
      throw new Error('el servidor de correo no responde');
    }
    this.enviados.push(carga.para);
  }
}
