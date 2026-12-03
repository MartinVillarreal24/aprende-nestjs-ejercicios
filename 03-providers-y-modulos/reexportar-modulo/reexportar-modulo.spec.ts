import { Test } from '@nestjs/testing';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('reexportar-modulo', () => {
  it('la aplicación arranca y GET /agenda responde', async () => {
    let app;
    try {
      const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
      app = moduleRef.createNestApplication();
      await app.init();
    } catch (error) {
      expect.fail(
        `La aplicación no arranca: AgendaController no encuentra RelojService. Mensaje de Nest: ${String(error).split('\n')[0]}`,
      );
    }

    const res = await request(app.getHttpServer()).get('/agenda');
    await app.close();

    expect(res.text, 'GET /agenda debería devolver "Son las 12:00".').toBe('Son las 12:00');
  });
});
