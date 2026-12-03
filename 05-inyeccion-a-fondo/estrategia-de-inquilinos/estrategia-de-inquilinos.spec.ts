import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule, registrarEstrategia } from './app.module.js';

describe('estrategia-de-inquilinos', () => {
  let app: INestApplication;

  beforeAll(async () => {
    registrarEstrategia();
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  async function instancia(inquilino: string): Promise<number> {
    const res = await request(app.getHttpServer())
      .get('/inquilino')
      .set('x-inquilino', inquilino);
    return res.body.instancia;
  }

  it('las peticiones del mismo inquilino comparten instancia', async () => {
    const primera = await instancia('acme');
    const segunda = await instancia('acme');

    expect(
      segunda,
      'Dos peticiones con x-inquilino: acme deberían compartir la misma instancia de InquilinoService, y ahora reciben instancias distintas. Revisa qué devuelve `resolve` para un árbol durable.',
    ).toBe(primera);
  });

  it('inquilinos distintos tienen instancias distintas', async () => {
    const acme = await instancia('acme');
    const globex = await instancia('globex');

    expect(
      globex,
      'Los inquilinos acme y globex no deberían compartir instancia.',
    ).not.toBe(acme);
  });
});
