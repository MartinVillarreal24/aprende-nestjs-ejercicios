import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('decorador-compuesto', () => {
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

  it('DELETE /fotos/:nombre responde 204 sin cuerpo', async () => {
    const res = await request(app.getHttpServer()).delete('/fotos/a.png');

    expect(res.status, 'DELETE /fotos/a.png debería responder 204: Eliminar tiene que combinar Delete(ruta) y HttpCode(204) con applyDecorators.').toBe(204);
    expect(res.text, 'Una respuesta 204 no lleva cuerpo.').toBe('');
  });

  it('el resto de rutas no cambian', async () => {
    const res = await request(app.getHttpServer()).get('/fotos');

    expect(res.status, 'GET /fotos debería seguir respondiendo 200.').toBe(200);
  });
});
