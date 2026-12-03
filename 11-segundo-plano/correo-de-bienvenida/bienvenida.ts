import { Injectable } from '@nestjs/common';
import { Mailer, type Mailable } from '@nestjs/mail';

@Injectable()
export class BienvenidaMail implements Mailable<{ nombre: string }> {
  // TODO: el asunto debe ser `Te damos la bienvenida, <nombre>` y el HTML
  // `<p>Hola <nombre>, gracias por registrarte.</p>`.
  // Cuidado: el nombre lo escribe el usuario. Construye el HTML con la
  // etiqueta `html` de @nestjs/mail para que se escape.
  render({ nombre }: { nombre: string }) {
    return {
      subject: 'Bienvenido',
      html: `<p>Hola ${nombre}</p>`,
    };
  }
}

@Injectable()
export class RegistroService {
  constructor(private readonly mailer: Mailer) {}

  // TODO: envía la BienvenidaMail al email indicado (mailer.send con la clase
  // del correo, `to` y `data`) y espera a que termine.
  async registrar(nombre: string, email: string) {
    return { nombre, email };
  }
}
