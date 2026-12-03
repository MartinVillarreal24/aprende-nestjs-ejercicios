import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('ruta-con-prefijo: /cursos', () => {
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

  it('GET /cursos devuelve la lista de cursos', async () => {
    const res = await request(app.getHttpServer()).get('/cursos');

    expect(res.status, 'GET /cursos debería responder con estado 200. Si recibes 404, falta el prefijo o el decorador @Get().').toBe(200);
    expect(res.body, 'GET /cursos debería devolver ["Nest", "TypeScript", "SQL"].').toEqual(['Nest', 'TypeScript', 'SQL']);
  });

  it('GET /cursos/populares devuelve el curso más popular', async () => {
    const res = await request(app.getHttpServer()).get('/cursos/populares');

    expect(res.status, 'GET /cursos/populares debería responder con estado 200. Si recibes 404, falta @Get(\'populares\').').toBe(200);
    expect(res.body, 'GET /cursos/populares debería devolver { nombre: "Nest", alumnos: 1200 }.').toEqual({
      nombre: 'Nest',
      alumnos: 1200,
    });
  });

  it('POST /cursos responde con 201', async () => {
    const res = await request(app.getHttpServer()).post('/cursos');

    expect(res.status, 'POST /cursos debería responder con estado 201. Si recibes 404, falta el decorador @Post().').toBe(201);
    expect(res.text, 'POST /cursos debería devolver "Curso creado".').toBe('Curso creado');
  });
});
