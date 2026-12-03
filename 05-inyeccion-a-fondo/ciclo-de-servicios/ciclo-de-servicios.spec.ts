import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('ciclo-de-servicios', () => {
  it('la aplicación arranca y GET /cursos responde', async () => {
    let app: INestApplication;
    try {
      const moduleRef = await Test.createTestingModule({
        imports: [AppModule],
      }).compile();
      app = moduleRef.createNestApplication();
      await app.init();
    } catch (error) {
      expect.fail(
        `La aplicación no arranca: dos servicios se necesitan entre sí y Nest no puede crear ninguno primero. Mensaje de Nest: ${String(error).split('\n')[0]}`,
      );
    }

    const res = await request(app.getHttpServer()).get('/cursos');
    await app.close();

    expect(res.body, 'GET /cursos debería devolver el profesor y sus cursos.').toEqual({
      profesor: 'Marta',
      cursos: ['Nest básico'],
    });
  });
});
