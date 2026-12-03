import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';
import { TareasService } from './tareas.service.js';

describe('servicio-de-tareas: TareasService', () => {
  it('agregar crea tareas con ids correlativos y sin completar', () => {
    const servicio = new TareasService();
    const primera = servicio.agregar('Comprar pan');
    const segunda = servicio.agregar('Regar las plantas');

    expect(primera, 'La primera tarea debería ser { id: 1, titulo: "Comprar pan", hecha: false }.').toEqual({
      id: 1,
      titulo: 'Comprar pan',
      hecha: false,
    });
    expect(segunda.id, 'La segunda tarea debería tener el id 2.').toBe(2);
  });

  it('listar devuelve las tareas guardadas, en orden', () => {
    const servicio = new TareasService();
    servicio.agregar('A');
    servicio.agregar('B');

    expect(
      servicio.listar().map((t) => t.titulo),
      'listar() debería devolver las tareas agregadas, en el orden en que las agregaste.',
    ).toEqual(['A', 'B']);
  });

  it('completar marca la tarea como hecha y devuelve undefined si no existe', () => {
    const servicio = new TareasService();
    servicio.agregar('A');

    expect(servicio.completar(1)?.hecha, 'completar(1) debería devolver la tarea con hecha: true.').toBe(true);
    expect(servicio.listar()[0].hecha, 'La tarea guardada también debería quedar con hecha: true.').toBe(true);
    expect(servicio.completar(99), 'completar(99) debería devolver undefined porque no existe esa tarea.').toBeUndefined();
  });
});

describe('servicio-de-tareas: la API', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /tareas y GET /tareas usan el mismo servicio', async () => {
    await request(app.getHttpServer()).post('/tareas').send({ titulo: 'Leer' });
    const res = await request(app.getHttpServer()).get('/tareas');

    expect(res.body, 'GET /tareas debería devolver la tarea creada con POST /tareas.').toEqual([
      { id: 1, titulo: 'Leer', hecha: false },
    ]);
  });
});
