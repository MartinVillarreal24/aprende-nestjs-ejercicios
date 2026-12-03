import { Injectable } from '@nestjs/common';
import { html, Mailer, type Mailable } from '@nestjs/mail';

interface DatosRecibo {
  numero: number;
  cliente: string;
  total: number;
}

@Injectable()
export class ReciboMail implements Mailable<DatosRecibo> {
  render({ numero, cliente, total }: DatosRecibo) {
    return {
      subject: `Recibo nº ${numero}`,
      html: html`<p>Gracias, ${cliente}.</p>`,
      replyTo: 'soporte@tienda.test',
      attachments: [{ filename: `recibo-${numero}.txt`, content: `Total: ${total}` }],
    };
  }
}

@Injectable()
export class NotificadorService {
  constructor(private readonly mailer: Mailer) {}

  async enviarRecibo(email: string, datos: DatosRecibo): Promise<{ enviado: boolean; motivo?: string }> {
    try {
      await this.mailer.send(ReciboMail, { to: email, data: datos });
      return { enviado: true };
    } catch (error) {
      return { enviado: false, motivo: (error as Error).message };
    }
  }
}
