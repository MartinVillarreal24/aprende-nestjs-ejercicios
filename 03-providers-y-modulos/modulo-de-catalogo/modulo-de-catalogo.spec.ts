import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule, CatalogoModule } from './app.module.js';

describe('modulo-de-catalogo', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /catalogo sigue funcionando', async () => {
    const res = await request(app.getHttpServer()).get('/catalogo');

    expect(res.body, 'GET /catalogo debería devolver ["Cuaderno", "Lápiz"].').toEqual(['Cuaderno', 'Lápiz']);
  });

  it('CatalogoModule contiene las piezas y AppModule lo importa', () => {
    expect(
      Reflect.getMetadata('controllers', CatalogoModule) ?? [],
      'CatalogoModule debería declarar el controlador en su lista controllers.',
    ).toHaveLength(1);
    expect(
      Reflect.getMetadata('providers', CatalogoModule) ?? [],
      'CatalogoModule debería declarar el servicio en su lista providers.',
    ).toHaveLength(1);
    expect(
      Reflect.getMetadata('imports', AppModule) ?? [],
      'AppModule debería importar CatalogoModule.',
    ).toContain(CatalogoModule);
    expect(
      Reflect.getMetadata('controllers', AppModule) ?? [],
      'AppModule ya no debería registrar controladores por su cuenta.',
    ).toHaveLength(0);
  });
});
