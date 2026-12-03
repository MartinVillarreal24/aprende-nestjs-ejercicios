import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('guard-clave-de-api', () => {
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

  it('sin cabecera responde 401', async () => {
    const res = await request(app.getHttpServer()).get('/informes');

    expect(res.status, 'Sin la cabecera X-Api-Key debería responder 401: lanza UnauthorizedException.').toBe(401);
  });

  it('con una clave equivocada responde 403', async () => {
    const res = await request(app.getHttpServer()).get('/informes').set('X-Api-Key', 'otra');

    expect(res.status, 'Con una clave equivocada debería responder 403: devuelve false desde canActivate.').toBe(403);
  });

  it('con la clave correcta deja pasar', async () => {
    const res = await request(app.getHttpServer()).get('/informes').set('X-Api-Key', 'secreta');

    expect(res.status, 'Con la clave "secreta" debería responder 200.').toBe(200);
    expect(res.body, 'La respuesta debería ser la lista de informes.').toEqual(['Ventas', 'Gastos']);
  });
});
