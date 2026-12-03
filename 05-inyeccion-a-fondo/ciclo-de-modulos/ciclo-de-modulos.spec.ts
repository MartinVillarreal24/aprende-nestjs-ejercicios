import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { describe, expect, it } from 'vitest';

describe('ciclo-de-modulos', () => {
  it('la aplicación arranca y GET /tienda responde', async () => {
    let app: INestApplication;
    try {
      const { AppModule } = await import('./app.module.js');
      const moduleRef = await Test.createTestingModule({
        imports: [AppModule],
      }).compile();
      app = moduleRef.createNestApplication();
      await app.init();
    } catch (error) {
      expect.fail(
        `La aplicación no arranca: los módulos tienda e inventario se importan entre sí. Revisa los dos archivos *.module.ts. Mensaje: ${String(error).split('\n')[0]}`,
      );
    }

    const res = await request(app.getHttpServer()).get('/tienda');
    await app.close();

    expect(res.body, 'GET /tienda debería devolver el nombre y las existencias.').toEqual({
      tienda: 'Tienda Central',
      existencias: 12,
    });
  });
});
