import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { html, Mailer, type Mailable } from '@nestjs/mail';
import { Job } from 'bullmq';

export interface TrabajoCorreo {
  tipo: 'bienvenida' | 'resumen';
  usuarioId: number;
  nombre: string;
  email: string;
}

@Injectable()
export class BienvenidaMail implements Mailable<{ nombre: string }> {
  render({ nombre }: { nombre: string }) {
    return { subject: `Te damos la bienvenida, ${nombre}`, html: html`<p>Hola ${nombre}, gracias por registrarte.</p>` };
  }
}

@Injectable()
export class ResumenMail implements Mailable<{ nombre: string }> {
  render({ nombre }: { nombre: string }) {
    return { subject: 'Tu resumen diario', html: html`<p>Hola ${nombre}, hoy hay novedades.</p>` };
  }
}

/** Recuerda qué correos ya se enviaron, para que un trabajo repetido no envíe dos veces. */
@Injectable()
export class EnviosRegistro {
  private readonly enviados = new Set<string>();

  yaEnviado(clave: string): boolean {
    return this.enviados.has(clave);
  }

  marcar(clave: string): void {
    this.enviados.add(clave);
  }
}

@Processor('correos')
export class CorreosProcessor extends WorkerHost {
  constructor(
    private readonly mailer: Mailer,
    private readonly registro: EnviosRegistro,
  ) {
    super();
  }

  // El id del trabajo (job.id) identifica el correo: es la clave del registro.
  //
  // TODO:
  //  1. Si el registro ya tiene esa clave, no hagas nada (return).
  //  2. Según job.data.tipo, envía BienvenidaMail o ResumenMail al email
  //     (mailer.send(Clase, { to, data: { nombre }, retry: false })). El
  //     reintento lo hace la COLA, no el mailer: retry: false.
  //  3. SOLO si el envío termina bien, marca la clave en el registro.
  //     Si el envío falla, deja que el error se propague (así la cola reintenta).
  async process(job: Job<TrabajoCorreo>): Promise<void> {
    await this.mailer.send(BienvenidaMail, { to: job.data.email, data: { nombre: job.data.nombre }, retry: false });
  }
}
