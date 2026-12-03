import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';
import { CrearTareaDto } from './crear-tarea.dto.js';
import { TareasController } from './tareas.controller.js';

describe('crear-tarea-con-dto: POST /tareas', () => {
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

  it('el método crear() declara el cuerpo con CrearTareaDto', () => {
    const tipos = Reflect.getMetadata('design:paramtypes', TareasController.prototype, 'crear');

    expect(tipos?.[0], 'El parámetro de crear() debe llevar @Body() y el tipo CrearTareaDto.').toBe(CrearTareaDto);
  });

  it('crea tareas con ids consecutivos', async () => {
    const primera = await request(app.getHttpServer()).post('/tareas').send({ titulo: 'Estudiar', horas: 2 });
    const segunda = await request(app.getHttpServer()).post('/tareas').send({ titulo: 'Descansar', horas: 1 });

    expect(primera.status, 'POST /tareas debería responder con estado 201.').toBe(201);
    expect(primera.body, 'La primera tarea debería ser { id: 1, titulo: "Estudiar", horas: 2, hecha: false }.').toEqual({
      id: 1,
      titulo: 'Estudiar',
      horas: 2,
      hecha: false,
    });
    expect(segunda.body.id, 'La segunda tarea debería tener id 2.').toBe(2);
    expect(segunda.body.titulo, 'La segunda tarea debería conservar su título.').toBe('Descansar');
  });
});
