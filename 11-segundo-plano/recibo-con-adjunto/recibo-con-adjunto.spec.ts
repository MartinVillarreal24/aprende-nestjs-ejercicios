import { InMemoryMailTransport, MailModule } from '@nestjs/mail';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { NotificadorService, ReciboMail } from './recibo.js';

describe('recibo-con-adjunto', () => {
  let transporte: InMemoryMailTransport;
  let servicio: NotificadorService;

  beforeEach(async () => {
    transporte = new InMemoryMailTransport();
    const moduleRef = await Test.createTestingModule({
      imports: [MailModule.forRoot({ transport: transporte, from: 'no-responder@tienda.test', retry: false })],
      providers: [ReciboMail, NotificadorService],
    }).compile();
    servicio = moduleRef.get(NotificadorService);
  });

  it('el recibo lleva asunto, adjunto y dirección de respuesta', async () => {
    const resultado = await servicio.enviarRecibo('ana@ejemplo.test', { numero: 7, cliente: 'Ana', total: 42 });

    expect(resultado, 'Si el envío va bien, enviarRecibo debería devolver { enviado: true }.').toEqual({ enviado: true });
    const correo = transporte.mails[0]!;
    expect(correo.subject, 'El asunto debería ser "Recibo nº 7".').toBe('Recibo nº 7');
    expect(correo.message.replyTo.map((d) => d.address), 'El correo debería responder a soporte@tienda.test (opción replyTo).').toEqual(['soporte@tienda.test']);
    expect(correo.attachment('recibo-7.txt').content.toString(), 'El adjunto recibo-7.txt debería contener "Total: 42".').toBe('Total: 42');
  });

  it('un fallo del transporte no llega a quien llama', async () => {
    transporte.failNext(new Error('SMTP caído'));

    const resultado = await servicio.enviarRecibo('ana@ejemplo.test', { numero: 8, cliente: 'Ana', total: 10 });

    expect(resultado, 'Si el envío falla, enviarRecibo debería devolver { enviado: false, motivo: "SMTP caído" } en lugar de lanzar.').toEqual({
      enviado: false,
      motivo: 'SMTP caído',
    });
  });
});
