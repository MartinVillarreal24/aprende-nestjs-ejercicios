import { Injectable } from '@nestjs/common';
import { html, Mailer, type Mailable } from '@nestjs/mail';

@Injectable()
export class BienvenidaMail implements Mailable<{ nombre: string }> {
  render({ nombre }: { nombre: string }) {
    return {
      subject: `Te damos la bienvenida, ${nombre}`,
      html: html`<p>Hola ${nombre}, gracias por registrarte.</p>`,
    };
  }
}

@Injectable()
export class RegistroService {
  constructor(private readonly mailer: Mailer) {}

  async registrar(nombre: string, email: string) {
    await this.mailer.send(BienvenidaMail, { to: email, data: { nombre } });
    return { nombre, email };
  }
}
