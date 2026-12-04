import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';
import { montarDocumentacion } from './swagger.js';

describe('montar-documentacion', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    montarDocumentacion(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('sirve la interfaz en /docs', async () => {
    const res = await request(app.getHttpServer()).get('/docs');

    expect(res.status, 'GET /docs debería responder 200: llama a SwaggerModule.setup("docs", app, ...).').toBe(200);
    expect(res.type, 'GET /docs debería devolver la página HTML de la interfaz.').toBe('text/html');
  });

  it('sirve el documento JSON en /docs/openapi.json', async () => {
    const res = await request(app.getHttpServer()).get('/docs/openapi.json');

    expect(res.status, 'GET /docs/openapi.json debería responder 200: usa la opción jsonDocumentUrl.').toBe(200);
    expect(res.body.info.title, 'El documento debería llevar el título "API de la tienda".').toBe('API de la tienda');
    expect(Object.keys(res.body.paths), 'El documento debería incluir la ruta /productos.').toEqual(['/productos']);
  });

  it('no sirve el YAML ni la ruta JSON por defecto', async () => {
    const yaml = await request(app.getHttpServer()).get('/docs/openapi.yaml');
    const porDefecto = await request(app.getHttpServer()).get('/docs-json');

    expect(yaml.status, 'El YAML no debería publicarse: usa la opción raw con solo "json".').toBe(404);
    expect(porDefecto.status, '/docs-json no debería existir cuando cambias jsonDocumentUrl.').toBe(404);
  });
});
