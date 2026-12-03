import { Test } from '@nestjs/testing';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('exportar-servicio', () => {
  it('la aplicación arranca y GET /perfiles/1 responde', async () => {
    let app;
    try {
      const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
      app = moduleRef.createNestApplication();
      await app.init();
    } catch (error) {
      expect.fail(
        `La aplicación no arranca: un módulo no encuentra un servicio de otro. Revisa qué módulo debe exportarlo. Mensaje de Nest: ${String(error).split('\n')[0]}`,
      );
    }

    const res = await request(app.getHttpServer()).get('/perfiles/1');
    await app.close();

    expect(res.text, 'GET /perfiles/1 debería devolver "Perfil de Ana".').toBe('Perfil de Ana');
  });
});
