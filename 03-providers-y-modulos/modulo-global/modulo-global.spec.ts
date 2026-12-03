import { Test } from '@nestjs/testing';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('modulo-global', () => {
  it('la aplicación arranca y GET /precios responde', async () => {
    let app;
    try {
      const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
      app = moduleRef.createNestApplication();
      await app.init();
    } catch (error) {
      expect.fail(
        `La aplicación no arranca: PreciosController no encuentra AjustesService. Mensaje de Nest: ${String(error).split('\n')[0]}`,
      );
    }

    const res = await request(app.getHttpServer()).get('/precios');
    await app.close();

    expect(res.text, 'GET /precios debería devolver "EUR".').toBe('EUR');
  });
});
