import { Module } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { RelojController } from './reloj.controller.js';

@Module({ controllers: [RelojController] })
class AppModule {}

describe('reloj-en-vivo: GET /reloj', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('emite tres eventos tick y termina', async () => {
    const res = await request(app.getHttpServer()).get('/reloj').buffer(true);

    expect(res.status).toBe(200);
    expect(res.headers['content-type'], 'Un endpoint @Sse responde con Content-Type text/event-stream.').toContain('text/event-stream');

    const eventos = res.text
      .trim()
      .split('\n\n')
      .map((bloque) => {
        const lineas = bloque.split('\n');
        return {
          tipo: lineas.find((l) => l.startsWith('event: '))?.slice(7),
          datos: lineas.find((l) => l.startsWith('data: '))?.slice(6),
        };
      });

    expect(eventos, 'Deberían llegar 3 eventos. Usa interval(20) con take(3).').toHaveLength(3);
    expect(
      eventos.map((e) => e.tipo),
      'Cada evento debería tener type: \'tick\' (la línea "event: tick").',
    ).toEqual(['tick', 'tick', 'tick']);
    expect(
      eventos.map((e) => e.datos),
      'Los datos deberían ser {"n":0}, {"n":1} y {"n":2} (el contador de interval).',
    ).toEqual(['{"n":0}', '{"n":1}', '{"n":2}']);
  });
});
