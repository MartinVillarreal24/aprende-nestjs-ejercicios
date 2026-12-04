import { type INestApplication, StandardSchemaValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('esquema-de-zod', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new StandardSchemaValidationPipe());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('el documento describe el cuerpo con las propiedades del esquema', () => {
    const documento: any = SwaggerModule.createDocument(app, new DocumentBuilder().build());
    const cuerpo = documento.paths['/resenas']?.post?.requestBody?.content?.['application/json']?.schema;

    expect(
      Object.keys(cuerpo?.properties ?? {}),
      'El cuerpo de POST /resenas debería tener producto, estrellas y comentario: pasa el esquema con @Body({ schema: ... }).',
    ).toEqual(['producto', 'estrellas', 'comentario']);
    expect(cuerpo?.required, 'comentario es opcional: solo producto y estrellas son obligatorias.').toEqual(['producto', 'estrellas']);
    expect(cuerpo?.properties?.estrellas?.maximum, 'estrellas debería tener maximum: 5, como el esquema.').toBe(5);
  });

  it('la misma opción hace que el pipe valide el cuerpo', async () => {
    const res = await request(app.getHttpServer()).post('/resenas').send({ producto: 'Silla', estrellas: 9 });

    expect(res.status, 'Con estrellas: 9 debería responder 400: el esquema de @Body lo validan los pipes de Standard Schema.').toBe(400);
  });
});
