import { Injectable } from '@nestjs/common';
import { OutboxInbox } from '@nestjs/outbox';

// A fake mail server that remembers what it sent.
@Injectable()
export class CorreoService {
  enviados: string[] = [];

  enviar(para: string) {
    this.enviados.push(para);
  }
}

@Injectable()
export class BienvenidaService {
  constructor(
    private readonly correo: CorreoService,
    private readonly bandeja: OutboxInbox,
  ) {}

  // Delivery is "at least once": the same message (same id) can arrive twice.
  // TODO: envía el correo solo la primera vez que llega un `idMensaje`, usando la bandeja de
  // entrada (`this.bandeja.process`) con el consumidor 'bienvenida'.
  // Devuelve true si se envió el correo y false si era un duplicado.
  async enviar(idMensaje: string, para: string): Promise<boolean> {
    this.correo.enviar(para);
    return true;
  }
}
