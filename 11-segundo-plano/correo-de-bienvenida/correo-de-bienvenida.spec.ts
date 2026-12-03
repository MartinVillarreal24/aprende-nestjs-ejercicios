import { InMemoryMailTransport, MailModule } from '@nestjs/mail';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { BienvenidaMail, RegistroService } from './bienvenida.js';

// Sin SMTP: InMemoryMailTransport guarda los correos en memoria para inspeccionarlos.
describe('correo-de-bienvenida', () => {
  let transporte: InMemoryMailTransport;
  let servicio: RegistroService;

  beforeEach(async () => {
    transporte = new InMemoryMailTransport();
    const moduleRef = await Test.createTestingModule({
      imports: [MailModule.forRoot({ transport: transporte, from: 'no-responder@tienda.test', retry: false })],
      providers: [BienvenidaMail, RegistroService],
    }).compile();
    servicio = moduleRef.get(RegistroService);
  });

  it('registrar() envía un correo de bienvenida al email', async () => {
    await servicio.registrar('Ana', 'ana@ejemplo.test');

    expect(transporte.mails, 'Debería haberse enviado exactamente un correo.').toHaveLength(1);
    const correo = transporte.mails[0]!;
    expect(correo.to.map((d) => d.address), 'El correo debería ir a ana@ejemplo.test.').toEqual(['ana@ejemplo.test']);
    expect(correo.subject, 'El asunto debería ser "Te damos la bienvenida, Ana".').toBe('Te damos la bienvenida, Ana');
    expect(correo.html, 'El HTML debería contener el saludo.').toContain('<p>Hola Ana, gracias por registrarte.</p>');
  });

  it('escapa el nombre en el HTML', async () => {
    await servicio.registrar('<script>alert(1)</script>', 'x@ejemplo.test');

    const html = transporte.mails[0]?.html ?? '';
    expect(html, 'El nombre no debería aparecer como etiqueta HTML real: usa la etiqueta `html`.').not.toContain('<script>');
    expect(html, 'El nombre debería aparecer escapado (&lt;script&gt;).').toContain('&lt;script&gt;');
  });
});
