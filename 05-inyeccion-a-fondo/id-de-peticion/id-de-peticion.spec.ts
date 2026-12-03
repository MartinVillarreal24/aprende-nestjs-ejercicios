import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('id-de-peticion', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('cada petición ve su propio identificador, aunque lleguen a la vez', async () => {
    const [a, b] = await Promise.all([
      request(app.getHttpServer()).get('/id').set('x-id', 'aaa'),
      request(app.getHttpServer()).get('/id').set('x-id', 'bbb'),
    ]);

    expect(
      a.text,
      'La petición con x-id: aaa debería ver "aaa". Si ves "sin-contexto", el middleware no guardó el identificador con almacen.run().',
    ).toBe('aaa');
    expect(b.text, 'La petición con x-id: bbb debería ver "bbb".').toBe('bbb');
  });
});
