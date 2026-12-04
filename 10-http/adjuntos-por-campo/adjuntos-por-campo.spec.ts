import { Module } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CorreoController } from './correo.controller.js';

@Module({ controllers: [CorreoController] })
class AppModule {}

describe('adjuntos-por-campo: POST /correo', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const texto = (contenido: string) => Buffer.from(contenido);

  it('separa los archivos por campo y conserva los campos de texto', async () => {
    const res = await request(app.getHttpServer())
      .post('/correo')
      .field('asunto', 'Hola')
      .attach('cuerpo', texto('mensaje'), 'mensaje.txt')
      .attach('adjuntos', texto('uno'), 'uno.txt')
      .attach('adjuntos', texto('dos'), 'dos.txt');
    expect(res.status, 'Debería responder 201. Usa FileFieldsInterceptor([{ name, maxCount }, ...]).').toBe(201);
    expect(res.body, 'Debería devolver { asunto: \'Hola\', cuerpo: \'mensaje.txt\', adjuntos: [\'uno.txt\', \'dos.txt\'] }.').toEqual({
      asunto: 'Hola',
      cuerpo: 'mensaje.txt',
      adjuntos: ['uno.txt', 'dos.txt'],
    });
  });

  it('el mensaje y los adjuntos son opcionales', async () => {
    const res = await request(app.getHttpServer()).post('/correo').field('asunto', 'Solo texto');
    expect(res.status).toBe(201);
    expect(res.body, 'Sin archivos: { asunto, cuerpo: null, adjuntos: [] }.').toEqual({ asunto: 'Solo texto', cuerpo: null, adjuntos: [] });
  });

  it('rechaza más adjuntos de los permitidos', async () => {
    const res = await request(app.getHttpServer())
      .post('/correo')
      .field('asunto', 'Demasiados')
      .attach('adjuntos', texto('1'), '1.txt')
      .attach('adjuntos', texto('2'), '2.txt')
      .attach('adjuntos', texto('3'), '3.txt');
    expect(res.status, 'Tres adjuntos superan maxCount: 2, debería dar 400.').toBe(400);
  });

  it('rechaza archivos en un campo no declarado', async () => {
    const res = await request(app.getHttpServer())
      .post('/correo')
      .field('asunto', 'Otro campo')
      .attach('extra', texto('x'), 'x.txt');
    expect(res.status, 'Un archivo en un campo que no está en la lista debería dar 400.').toBe(400);
  });
});
