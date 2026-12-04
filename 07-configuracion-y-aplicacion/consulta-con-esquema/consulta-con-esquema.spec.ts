import { Test } from '@nestjs/testing';
import { StandardSchemaValidationPipe, type INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ProductsController } from './products.controller.js';

describe('consulta-con-esquema', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [ProductsController],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new StandardSchemaValidationPipe());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const consultar = (url: string) => request(app.getHttpServer()).get(url);

  it('sin parámetros usa los valores por defecto', async () => {
    const res = await consultar('/products');

    expect(res.status, 'GET /products sin parámetros debería dar 200.').toBe(200);
    expect(res.body, 'Sin parámetros: page 1, limit 10 y search null.').toMatchObject({ page: 1, limit: 10, search: null });
  });

  it('convierte los textos en números y limpia search', async () => {
    const res = await consultar('/products?page=3&limit=25&search=%20pienso%20');

    expect(res.body.page, 'page="3" debería llegar como el número 3.').toBe(3);
    expect(res.body.tipoPage, 'page debería ser de tipo number, no string. Usa z.coerce.number().').toBe('number');
    expect(res.body.limit, 'limit debería ser 25.').toBe(25);
    expect(res.body.search, 'search debería llegar sin espacios: "pienso".').toBe('pienso');
  });

  it('rechaza valores fuera de rango o que no son números', async () => {
    const pagina = await consultar('/products?page=0');
    const limite = await consultar('/products?limit=51');
    const texto = await consultar('/products?page=abc');

    expect(pagina.status, 'page=0 debería dar 400: el mínimo es 1.').toBe(400);
    expect(limite.status, 'limit=51 debería dar 400: el máximo es 50.').toBe(400);
    expect(texto.status, 'page=abc debería dar 400.').toBe(400);
  });

  it('rechaza números decimales y un límite de 0', async () => {
    const decimal = await consultar('/products?page=1.5');
    const cero = await consultar('/products?limit=0');

    expect(decimal.status, 'page=1.5 debería dar 400: page es un número entero. Usa int().').toBe(400);
    expect(cero.status, 'limit=0 debería dar 400: el mínimo es 1.').toBe(400);
  });
});
