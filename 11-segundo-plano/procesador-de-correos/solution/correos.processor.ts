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
  async process(job: Job<TrabajoCorreo>): Promise<void> {
    const clave = job.id!;
    if (this.registro.yaEnviado(clave)) {
      return;
    }
    const { tipo, nombre, email } = job.data;
    const clase = tipo === 'bienvenida' ? BienvenidaMail : ResumenMail;
    await this.mailer.send(clase, { to: email, data: { nombre }, retry: false });
    this.registro.marcar(clave);
  }
}
