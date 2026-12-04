import { Test } from '@nestjs/testing';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('respuesta-con-variantes', () => {
  let documento: any;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();
    documento = SwaggerModule.createDocument(app, new DocumentBuilder().build());
    await app.close();
  });

  it('la respuesta 200 puede ser un Gato o un Perro', () => {
    const esquema = documento.paths['/mascotas/{id}']?.get?.responses?.['200']?.content?.['application/json']?.schema;

    expect(
      esquema?.oneOf,
      'La respuesta 200 debería tener schema.oneOf con referencias a Gato y Perro: usa getSchemaPath en @ApiOkResponse.',
    ).toEqual([{ $ref: '#/components/schemas/Gato' }, { $ref: '#/components/schemas/Perro' }]);
  });

  it('Gato y Perro existen como esquemas del documento', () => {
    expect(
      Object.keys(documento.components.schemas).sort(),
      'Gato y Perro deberían estar en components.schemas: ningún método los usa directamente, así que regístralos con @ApiExtraModels.',
    ).toEqual(['Gato', 'Perro']);
  });
});
