import { Test } from '@nestjs/testing';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('valor-constante', () => {
  it('GET /precio aplica el IVA del 21 %', async () => {
    let app;
    try {
      const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
      app = moduleRef.createNestApplication();
      await app.init();
    } catch (error) {
      expect.fail(
        `La aplicación no arranca: nadie ofrece el token 'IVA'. Regístralo en providers con useValue. Mensaje de Nest: ${String(error).split('\n')[0]}`,
      );
    }

    const res = await request(app.getHttpServer()).get('/precio');
    await app.close();

    expect(res.body, 'GET /precio debería devolver { final: 121 } (100 con un 21 % de IVA).').toEqual({ final: 121 });
  });
});
