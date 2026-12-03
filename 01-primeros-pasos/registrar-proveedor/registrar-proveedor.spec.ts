import { Test } from '@nestjs/testing';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('registrar-proveedor', () => {
  it('la aplicación arranca y GET /hora responde', async () => {
    let app;
    try {
      const moduleRef = await Test.createTestingModule({
        imports: [AppModule],
      }).compile();
      app = moduleRef.createNestApplication();
      await app.init();
    } catch (error) {
      expect.fail(
        `La aplicación no arranca: Nest no encuentra algo que el controlador necesita. Revisa app.module.ts. Mensaje de Nest: ${String(error).split('\n')[0]}`,
      );
    }

    const res = await request(app.getHttpServer()).get('/hora');
    await app.close();

    expect(res.status, 'GET /hora debería responder con estado 200.').toBe(200);
    expect(res.text, 'GET /hora debería devolver la hora que da RelojService ("12:00").').toBe('12:00');
  });
});
