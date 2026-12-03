import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('codigos-de-estado: códigos de estado', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /reservas/encolar responde 202 y conserva el mensaje', async () => {
    const res = await request(app.getHttpServer()).post('/reservas/encolar');

    expect(res.status, 'POST /reservas/encolar debería responder con estado 202 (Accepted). Usa @HttpCode().').toBe(202);
    expect(res.text, 'El cuerpo debería seguir siendo "Tu reserva se procesará pronto".').toBe('Tu reserva se procesará pronto');
  });

  it('DELETE /reservas/7 responde 204 sin cuerpo', async () => {
    const res = await request(app.getHttpServer()).delete('/reservas/7');

    expect(res.status, 'DELETE /reservas/7 debería responder con estado 204 (No Content). Usa @HttpCode().').toBe(204);
    expect(res.text, 'Una respuesta 204 no lleva cuerpo.').toBe('');
  });
});
