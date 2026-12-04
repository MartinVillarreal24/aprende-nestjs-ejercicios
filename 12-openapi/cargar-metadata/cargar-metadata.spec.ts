import { Test } from '@nestjs/testing';
import { beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';
import { crearDocumento } from './documento.js';
import metadata from './metadata.js';

describe('cargar-metadata', () => {
  let documento: any;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();
    documento = await crearDocumento(app, metadata);
    await app.close();
  });

  it('el DTO se documenta sin ningún @ApiProperty', () => {
    const esquema = documento.components.schemas.CrearProductoDto;

    expect(
      Object.keys(esquema?.properties ?? {}),
      'CrearProductoDto debería tener nombre, precio y etiquetas: carga metadata.ts con SwaggerModule.loadPluginMetadata antes de crear el documento.',
    ).toEqual(['nombre', 'precio', 'etiquetas']);
    expect(esquema?.properties?.nombre?.description, 'El comentario de la propiedad debería llegar como descripción.').toBe(
      'Nombre visible del producto',
    );
    expect(esquema?.required, 'etiquetas es opcional: solo nombre y precio son obligatorias.').toEqual(['nombre', 'precio']);
  });

  it('las respuestas salen del tipo que devuelve cada método', () => {
    const listar = documento.paths['/productos']?.get?.responses?.['200']?.content?.['application/json']?.schema;

    expect(listar, 'GET /productos debería devolver una lista de CrearProductoDto, deducida del tipo de retorno.').toEqual({
      type: 'array',
      items: { $ref: '#/components/schemas/CrearProductoDto' },
    });
  });
});
