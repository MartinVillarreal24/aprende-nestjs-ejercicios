import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule, estado } from './app.module.js';

describe('cargar-perezoso', () => {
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

  it('PesadoModule no se carga al arrancar', () => {
    expect(
      estado.construcciones,
      'PesadoService ya se construyó al arrancar la aplicación. Quita PesadoModule de los imports de AppModule y cárgalo con LazyModuleLoader cuando llegue la petición.',
    ).toBe(0);
  });

  it('se carga con la primera petición y no se repite', async () => {
    const primera = await request(app.getHttpServer()).get('/calculo');
    const segunda = await request(app.getHttpServer()).get('/calculo');

    expect(primera.text, 'GET /calculo debería responder "cálculo terminado".').toBe(
      'cálculo terminado',
    );
    expect(segunda.text, 'La segunda petición también debería responder.').toBe(
      'cálculo terminado',
    );
    expect(
      estado.construcciones,
      'PesadoService debería construirse una sola vez: LazyModuleLoader recuerda los módulos ya cargados.',
    ).toBe(1);
  });
});
