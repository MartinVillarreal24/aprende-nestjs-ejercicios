import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('escalar-color', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const consulta = (query: string, variables?: Record<string, unknown>) =>
    request(app.getHttpServer()).post('/graphql').send({ query, variables });

  it('un color válido pasa y vuelve igual', async () => {
    const res = await consulta('{ pintar(color: "#00ff00") colorFavorito }');

    expect(res.body.data, 'Un color como "#00ff00" debería aceptarse y devolverse tal cual.').toEqual({ pintar: '#00ff00', colorFavorito: '#FF8800' });
  });

  it('rechaza un texto que no es un color (en la consulta)', async () => {
    const res = await consulta('{ pintar(color: "rojo") }');

    expect(res.body.errors?.[0]?.message, '"rojo" no es un color: parseLiteral debería lanzar un error con ese texto.').toContain('rojo');
    expect(res.body.data, 'Con un valor inválido no debería haber datos.').toBeUndefined();
  });

  it('rechaza un texto que no es un color (en una variable)', async () => {
    const res = await consulta('query Pintar($c: ColorHex!) { pintar(color: $c) }', { c: '#12345' });

    expect(res.body.errors?.[0]?.message, '"#12345" tiene solo cinco dígitos: parseValue debería rechazarlo.').toContain('#12345');
  });
});
