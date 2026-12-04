import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { ReportesModule, RolGuard } from './reportes.js';

// Exercise: RolGuard requires the x-rol: admin header, and these tests do not
// send it. We want to test the report, not the guard: replace it in arrancar().
// Do not change the tests.
describe('ReportesController (e2e)', () => {
  let app: INestApplication;

  async function arrancar(): Promise<INestApplication> {
    const moduleRef = await Test.createTestingModule({
      imports: [ReportesModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
    return app;
  }

  afterEach(async () => {
    await app.close();
  });

  it('GET /reportes/ventas devuelve los dos meses', async () => {
    await arrancar();

    const res = await request(app.getHttpServer()).get('/reportes/ventas');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([
      { mes: 'enero', total: 120 },
      { mes: 'febrero', total: 95 },
    ]);
  });

  it('el guard real bloquea a quien no es admin', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [ReportesModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();

    const res = await request(app.getHttpServer()).get('/reportes/ventas').set('x-rol', 'visitante');

    expect(res.status).toBe(403);
  });
});
