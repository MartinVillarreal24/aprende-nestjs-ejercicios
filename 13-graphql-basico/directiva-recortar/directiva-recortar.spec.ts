import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('directiva-recortar', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const consulta = (query: string) => request(app.getHttpServer()).post('/graphql').send({ query });

  it('cada campo se recorta a su propio máximo', async () => {
    const res = await consulta('{ noticia { titular resumen } }');

    expect(res.body.data?.noticia, 'titular debería quedar en 12 caracteres ("Abre la nuev") y resumen en 30 ("Tras dos años de obras, la bib").').toEqual({
      titular: 'Abre la nuev',
      resumen: 'Tras dos años de obras, la bib',
    });
  });

  it('un campo sin la directiva llega completo', async () => {
    const res = await consulta('{ noticia { autor } }');

    expect(res.body.data?.noticia.autor, 'autor no lleva la directiva: debería ser "Redacción".').toBe('Redacción');
  });
});
