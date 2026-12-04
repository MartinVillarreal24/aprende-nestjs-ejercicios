import { Test } from '@nestjs/testing';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('parametros-documentados', () => {
  let paths: any;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();
    paths = (SwaggerModule.createDocument(app, new DocumentBuilder().build()) as any).paths;
    await app.close();
  });

  const parametro = (ruta: string, nombre: string) =>
    paths[ruta]?.get?.parameters?.find((p: any) => p.name === nombre);

  it('categoria es un parámetro de query opcional con sus valores', () => {
    const categoria = parametro('/catalogo', 'categoria');

    expect(categoria?.in, 'categoria debería ser un parámetro de query.').toBe('query');
    expect(categoria?.required, 'categoria debería ser opcional: usa required: false en @ApiQuery.').toBe(false);
    expect(categoria?.schema?.enum, 'categoria debería listar "hogar" y "oficina": usa enum: Categoria.').toEqual(['hogar', 'oficina']);
  });

  it('pagina es un número opcional', () => {
    const pagina = parametro('/catalogo', 'pagina');

    expect(pagina?.required, 'pagina debería ser opcional: usa required: false.').toBe(false);
    expect(pagina?.schema?.type, 'pagina debería ser de tipo number.').toBe('number');
  });

  it('sku lleva su descripción', () => {
    expect(
      parametro('/catalogo/{sku}', 'sku')?.description,
      'El parámetro sku debería describirse como "Código del producto": usa @ApiParam.',
    ).toBe('Código del producto');
  });
});
