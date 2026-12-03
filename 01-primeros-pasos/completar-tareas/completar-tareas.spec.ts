import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';
import { TareasService } from './tareas/tareas.service.js';

describe('completar-tareas', () => {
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

  it('el servicio devuelve la lista de tareas', () => {
    const servicio = new TareasService() as TareasService & { listar?: () => string[] };

    expect(
      servicio.listar?.(),
      'TareasService debería tener un método listar() que devuelva ["Aprender Nest", "Generar piezas con la CLI"].',
    ).toEqual(['Aprender Nest', 'Generar piezas con la CLI']);
  });

  it('GET /tareas responde con esa lista en JSON', async () => {
    const res = await request(app.getHttpServer()).get('/tareas');

    expect(res.status, 'GET /tareas debería responder con estado 200. Si recibes 404, el controlador aún no tiene la ruta.').toBe(200);
    expect(res.body, 'GET /tareas debería devolver la lista que entrega TareasService.listar().').toEqual([
      'Aprender Nest',
      'Generar piezas con la CLI',
    ]);
  });
});
