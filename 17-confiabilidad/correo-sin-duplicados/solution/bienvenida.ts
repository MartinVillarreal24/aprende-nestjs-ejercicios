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
  async enviar(idMensaje: string, para: string): Promise<boolean> {
    const resultado = await this.bandeja.process('bienvenida', idMensaje, () => this.correo.enviar(para));
    return !resultado.duplicate;
  }
}
