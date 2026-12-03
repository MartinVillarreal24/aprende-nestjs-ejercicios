import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('saltar-limite-en-salud', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('/salud nunca se limita', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 15; i++) {
      statuses.push((await request(app.getHttpServer()).get('/salud')).status);
    }

    expect(new Set(statuses), 'Con dos limitadores con nombre, @SkipThrottle() sin argumentos solo salta el llamado "default": nombra los dos.').toEqual(new Set([200]));
  });

  it('/datos sigue limitado por el limitador corto', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 4; i++) {
      statuses.push((await request(app.getHttpServer()).get('/datos')).status);
    }

    expect(statuses, 'La cuarta petición en un segundo debería dar 429.').toEqual([200, 200, 200, 429]);
  });
});
