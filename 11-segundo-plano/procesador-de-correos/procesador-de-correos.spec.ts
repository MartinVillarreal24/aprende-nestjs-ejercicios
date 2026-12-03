import { InMemoryMailTransport, MailModule } from '@nestjs/mail';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { BienvenidaMail, CorreosProcessor, EnviosRegistro, ResumenMail, type TrabajoCorreo } from './correos.processor.js';

// Sin Redis: el procesador es una clase con process(job); le damos trabajos falsos.
function trabajo(id: string, datos: Partial<TrabajoCorreo> = {}) {
  return { id, data: { tipo: 'bienvenida', usuarioId: 1, nombre: 'Ana', email: 'ana@ejemplo.test', ...datos } } as never;
}

describe('procesador-de-correos', () => {
  let transporte: InMemoryMailTransport;
  let procesador: CorreosProcessor;

  beforeEach(async () => {
    transporte = new InMemoryMailTransport();
    const moduleRef = await Test.createTestingModule({
      imports: [MailModule.forRoot({ transport: transporte, from: 'no-responder@tienda.test' })],
      providers: [CorreosProcessor, EnviosRegistro, BienvenidaMail, ResumenMail],
    }).compile();
    procesador = moduleRef.get(CorreosProcessor);
  });

  it('un trabajo de bienvenida envía la bienvenida', async () => {
    await procesador.process(trabajo('bienvenida-1'));

    expect(transporte.mails.map((m) => m.subject), 'Debería enviarse un correo con el asunto "Te damos la bienvenida, Ana".').toEqual(['Te damos la bienvenida, Ana']);
  });

  it('un trabajo de resumen envía el resumen', async () => {
    await procesador.process(trabajo('resumen-1-2026-01-01', { tipo: 'resumen' }));

    expect(transporte.mails.map((m) => m.subject), 'Un trabajo de tipo "resumen" debería enviar ResumenMail ("Tu resumen diario").').toEqual(['Tu resumen diario']);
  });

  it('el mismo trabajo procesado dos veces envía una sola vez', async () => {
    await procesador.process(trabajo('bienvenida-1'));
    await procesador.process(trabajo('bienvenida-1'));

    expect(transporte.mails, 'El segundo proceso del mismo id debería omitirse: la cola puede entregar un trabajo más de una vez.').toHaveLength(1);
  });

  it('trabajos distintos envían correos distintos', async () => {
    await procesador.process(trabajo('bienvenida-1'));
    await procesador.process(trabajo('bienvenida-2', { nombre: 'Luis', email: 'luis@ejemplo.test' }));

    expect(transporte.mails, 'Cada trabajo con un id distinto debería enviar su correo.').toHaveLength(2);
  });

  it('si el envío falla, el error se propaga y el trabajo no se da por enviado', async () => {
    transporte.failNext(new Error('SMTP caído'));

    await expect(procesador.process(trabajo('bienvenida-3')), 'El error del envío debería propagarse para que la cola reintente.').rejects.toThrow('SMTP caído');

    await procesador.process(trabajo('bienvenida-3'));
    expect(transporte.mails, 'Tras el fallo, el reintento del mismo trabajo SÍ debería enviar el correo (no marques como enviado antes de tiempo).').toHaveLength(1);
  });
});
