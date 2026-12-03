import { Controller, Module, Post, Req } from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { crearApp } from './crear-app.js';

@Controller('importar')
class ImportarController {
  @Post()
  importar(@Req() req: RawBodyRequest<Request>): { bytes: number | null; claves: number } {
    return { bytes: req.rawBody?.length ?? null, claves: Object.keys(req.body ?? {}).length };
  }
}

@Module({ controllers: [ImportarController] })
class ImportarModule {}

describe('limite-de-cuerpo: crearApp()', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    app = await crearApp(ImportarModule);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('acepta un JSON de unos 300 KB', async () => {
    const cuerpo = JSON.stringify({ relleno: 'a'.repeat(300_000) });
    const res = await request(app.getHttpServer())
      .post('/importar')
      .set('Content-Type', 'application/json')
      .send(cuerpo);

    expect(res.status, 'Un JSON de 300 KB debería aceptarse. Si recibes 413, sube el límite con app.useBodyParser(\'json\', { limit: \'2mb\' }).').toBe(201);
    expect(res.body.claves, 'El cuerpo JSON debería llegar interpretado (una clave: relleno).').toBe(1);
  });

  it('expone el cuerpo sin procesar', async () => {
    const cuerpo = JSON.stringify({ a: 1 });
    const res = await request(app.getHttpServer())
      .post('/importar')
      .set('Content-Type', 'application/json')
      .send(cuerpo);

    expect(res.body.bytes, 'req.rawBody debería tener los bytes del cuerpo. Activa la opción `rawBody: true` al crear la aplicación.').toBe(
      Buffer.byteLength(cuerpo),
    );
  });

  it('sigue rechazando cuerpos mayores que el límite', async () => {
    const res = await request(app.getHttpServer())
      .post('/importar')
      .set('Content-Type', 'application/json')
      .send(JSON.stringify({ relleno: 'a'.repeat(3_000_000) }));

    expect(res.status, 'Un JSON de 3 MB debería rechazarse con 413 (el límite es 2mb, no infinito).').toBe(413);
  });
});
