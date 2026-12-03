import { FastifyAdapter } from '@nestjs/platform-fastify';
import { ExpressAdapter } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

async function pedir(adaptador: 'express' | 'fastify') {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  const app: INestApplication = moduleRef.createNestApplication(
    adaptador === 'fastify' ? new FastifyAdapter() : new ExpressAdapter(),
  );
  await app.init();
  if (adaptador === 'fastify') {
    await app.getHttpAdapter().getInstance().ready();
  }
  const res = await request(app.getHttpServer())
    .get('/saludo')
    .set('x-nombre', 'Ana');
  await app.close();
  return res;
}

describe('mismo-codigo-dos-plataformas', () => {
  it('responde igual con Express', async () => {
    const res = await pedir('express');

    expect(res.text, 'Con Express, GET /saludo con x-nombre: Ana debería responder "Hola, Ana".').toBe(
      'Hola, Ana',
    );
  });

  it('responde igual con Fastify', async () => {
    const res = await pedir('fastify');

    expect(
      res.text,
      'Con Fastify, GET /saludo con x-nombre: Ana debería responder "Hola, Ana". El objeto de la petición cambia según la plataforma: deja que Nest lea el encabezado por ti.',
    ).toBe('Hola, Ana');
  });
});
