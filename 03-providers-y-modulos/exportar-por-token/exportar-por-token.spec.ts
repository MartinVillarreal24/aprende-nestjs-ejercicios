import { Test } from '@nestjs/testing';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('exportar-por-token', () => {
  it('la aplicación arranca y GET /moneda responde', async () => {
    let app;
    try {
      const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
      app = moduleRef.createNestApplication();
      await app.init();
    } catch (error) {
      expect.fail(
        `La aplicación no arranca: PreciosController no encuentra el token MONEDA. Mensaje de Nest: ${String(error).split('\n')[0]}`,
      );
    }

    const res = await request(app.getHttpServer()).get('/moneda');
    await app.close();

    expect(res.text, 'GET /moneda debería devolver "EUR".').toBe('EUR');
  });
});
