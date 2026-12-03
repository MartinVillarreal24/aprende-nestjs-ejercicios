import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('interceptor-tiempo', () => {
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

  it('la respuesta lleva X-Tiempo-Ms con un número', async () => {
    const res = await request(app.getHttpServer()).get('/informes');

    expect(res.headers['x-tiempo-ms'], 'Falta la cabecera X-Tiempo-Ms: ponla con res.setHeader después de next.handle().').toBeDefined();
    expect(res.headers['x-tiempo-ms'], 'X-Tiempo-Ms debería ser un número entero de milisegundos.').toMatch(/^\d+$/);
  });

  it('mide el tiempo del método, no el del interceptor', async () => {
    const res = await request(app.getHttpServer()).get('/informes');

    expect(Number(res.headers['x-tiempo-ms']), 'El método tarda unos 40 ms: la cabecera debería valer al menos 35. Calcula la diferencia dentro de tap(), cuando el método ya terminó.').toBeGreaterThanOrEqual(35);
  });

  it('la respuesta del método no cambia', async () => {
    const res = await request(app.getHttpServer()).get('/informes');

    expect(res.body, 'El cuerpo debería seguir siendo { listo: true }: usa tap(), que no modifica el valor.').toEqual({ listo: true });
  });
});
