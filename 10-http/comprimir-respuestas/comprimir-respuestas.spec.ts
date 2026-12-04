import { Controller, Get, Module } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { crearApp } from './crear-app.js';

@Controller()
class DatosController {
  @Get('grande')
  grande(): { id: number; nombre: string }[] {
    return Array.from({ length: 300 }, (_, id) => ({ id, nombre: `producto-${id}` }));
  }

  @Get('pequeno')
  pequeno(): { ok: boolean } {
    return { ok: true };
  }
}

@Module({ controllers: [DatosController] })
class AppModule {}

describe('comprimir-respuestas: crearApp()', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    app = await crearApp(AppModule);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('comprime una respuesta grande si el cliente lo acepta', async () => {
    const res = await request(app.getHttpServer()).get('/grande').set('Accept-Encoding', 'gzip');
    expect(res.headers['content-encoding'], 'Con Accept-Encoding: gzip la respuesta debería llegar comprimida. Registra app.use(compression()).').toBe('gzip');
    expect(res.body, 'El cliente descomprime solo: el contenido debería ser el mismo.').toHaveLength(300);
  });

  it('no comprime si el cliente no lo acepta', async () => {
    const res = await request(app.getHttpServer()).get('/grande').set('Accept-Encoding', 'identity');
    expect(res.headers['content-encoding'], 'Con Accept-Encoding: identity no debería comprimir.').toBeUndefined();
  });

  it('no comprime respuestas diminutas', async () => {
    const res = await request(app.getHttpServer()).get('/pequeno').set('Accept-Encoding', 'gzip');
    expect(res.headers['content-encoding'], 'Una respuesta de pocos bytes no vale la pena comprimirla: el paquete lo decide solo.').toBeUndefined();
    expect(res.body).toEqual({ ok: true });
  });
});
