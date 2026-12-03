import { Injectable } from '@nestjs/common';
import { html, Mailer, type Mailable } from '@nestjs/mail';

interface DatosRecibo {
  numero: number;
  cliente: string;
  total: number;
}

@Injectable()
export class ReciboMail implements Mailable<DatosRecibo> {
  // TODO: además del asunto y el HTML, el correo debe llevar:
  //   - asunto `Recibo nº <numero>`
  //   - responder a soporte@tienda.test (opción `replyTo`)
  //   - un adjunto `recibo-<numero>.txt` con el texto `Total: <total>`
  //     (opción `attachments`, con `filename` y `content`)
  render({ numero, cliente, total }: DatosRecibo) {
    return {
      subject: 'Recibo',
      html: html`<p>Gracias, ${cliente}.</p>`,
    };
  }
}

@Injectable()
export class NotificadorService {
  constructor(private readonly mailer: Mailer) {}

  // TODO: envía el recibo. Si el envío falla, NO dejes que el error llegue a
  // quien llama: devuelve { enviado: false, motivo: <mensaje del error> }.
  // Si todo va bien, devuelve { enviado: true }.
  async enviarRecibo(email: string, datos: DatosRecibo): Promise<{ enviado: boolean; motivo?: string }> {
    await this.mailer.send(ReciboMail, { to: email, data: datos });
    return { enviado: true };
  }
}
