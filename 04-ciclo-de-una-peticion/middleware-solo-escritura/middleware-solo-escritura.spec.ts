import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('middleware-solo-escritura', () => {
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
  it('leer notas no pide clave', async () => {
    const res = await request(app.getHttpServer()).get('/notas');

    expect(res.status, 'GET /notas debería responder 200 sin clave: el middleware solo protege escribir y borrar.').toBe(200);
  });

  it('crear una nota sin clave da 401', async () => {
    const res = await request(app.getHttpServer()).post('/notas');

    expect(res.status, 'POST /notas sin la cabecera X-Clave debería dar 401.').toBe(401);
  });

  it('borrar una nota sin clave da 401', async () => {
    const res = await request(app.getHttpServer()).delete('/notas/1');

    expect(res.status, 'DELETE /notas/1 sin la cabecera X-Clave debería dar 401.').toBe(401);
  });

  it('con la clave correcta se puede crear y borrar', async () => {
    const creada = await request(app.getHttpServer()).post('/notas').set('X-Clave', 'abc123');
    const borrada = await request(app.getHttpServer()).delete('/notas/1').set('X-Clave', 'abc123');

    expect(creada.status, 'POST /notas con la clave correcta debería responder 201.').toBe(201);
    expect(borrada.status, 'DELETE /notas/1 con la clave correcta debería responder 200.').toBe(200);
  });
});
