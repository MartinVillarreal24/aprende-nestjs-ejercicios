import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { PagosFalsoModule, PagosModule, TiendaModule } from './tienda.js';

// TiendaModule importa PagosModule, que llama a una pasarela real y falla
// en las pruebas. Sustituye el módulo entero por PagosFalsoModule en
// beforeEach (overrideModule + useModule). No cambies las pruebas.
describe('Tienda (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [TiendaModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('POST /tienda/comprar confirma el pago con la referencia del módulo falso', async () => {
    const res = await request(app.getHttpServer()).post('/tienda/comprar').send({ importe: 25 });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ estado: 'pagado', referencia: 'falso-25' });
  });

  it('cada compra usa su importe', async () => {
    const res = await request(app.getHttpServer()).post('/tienda/comprar').send({ importe: 8 });

    expect(res.body.referencia).toBe('falso-8');
  });
});
