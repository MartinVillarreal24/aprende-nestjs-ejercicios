import { Test } from '@nestjs/testing';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('respuesta-paginada', () => {
  let documento: any;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();
    documento = SwaggerModule.createDocument(app, new DocumentBuilder().build());
    await app.close();
  });

  const esquema = (ruta: string) => documento.paths[ruta]?.get?.responses?.['200']?.content?.['application/json']?.schema;

  it('la respuesta combina la página con la lista de productos', () => {
    expect(
      esquema('/productos'),
      'GET /productos debería devolver allOf: la referencia a Pagina y un objeto cuya propiedad resultados es un array de Producto.',
    ).toEqual({
      allOf: [
        { $ref: '#/components/schemas/Pagina' },
        { properties: { resultados: { type: 'array', items: { $ref: '#/components/schemas/Producto' } } } },
      ],
    });
  });

  it('el mismo decorador sirve para otro modelo', () => {
    expect(
      esquema('/clientes')?.allOf?.[1]?.properties?.resultados?.items,
      'GET /clientes debería listar referencias a Cliente: el modelo es el parámetro del decorador.',
    ).toEqual({ $ref: '#/components/schemas/Cliente' });
  });

  it('registra Pagina, Producto y Cliente en el documento', () => {
    expect(
      Object.keys(documento.components.schemas).sort(),
      'Pagina, Producto y Cliente deberían estar en components.schemas: añade @ApiExtraModels dentro del decorador.',
    ).toEqual(['Cliente', 'Pagina', 'Producto']);
  });

  it('Pagina documenta su total', () => {
    expect(
      documento.components.schemas.Pagina?.properties?.total,
      'Pagina debería documentar total como número: añade @ApiProperty() en la clase.',
    ).toEqual({ type: 'number' });
  });
});
