import { Test } from '@nestjs/testing';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('propiedades-de-producto', () => {
  let esquema: any;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();
    const documento: any = SwaggerModule.createDocument(app, new DocumentBuilder().build());
    esquema = documento.components.schemas.CrearProductoDto;
    await app.close();
  });

  it('documenta las propiedades del DTO', () => {
    expect(
      Object.keys(esquema?.properties ?? {}),
      'El esquema CrearProductoDto debería tener las cinco propiedades: añade @ApiProperty() a cada una.',
    ).toEqual(['nombre', 'precio', 'etiquetas', 'estado', 'descuento']);
  });

  it('describe el nombre', () => {
    expect(esquema?.properties?.nombre?.description, 'nombre debería tener la descripción "Nombre visible".').toBe('Nombre visible');
  });

  it('limita el precio a 0 o más', () => {
    expect(esquema?.properties?.precio?.minimum, 'precio debería llevar minimum: 0.').toBe(0);
  });

  it('declara etiquetas como lista de textos', () => {
    expect(
      esquema?.properties?.etiquetas,
      'etiquetas debería ser un array de strings: indica type: [String], porque TypeScript no conserva el tipo de los elementos.',
    ).toEqual({ type: 'array', items: { type: 'string' } });
  });

  it('lista los valores posibles del estado', () => {
    expect(esquema?.properties?.estado?.enum, 'estado debería listar "borrador" y "publicado": usa la opción enum.').toEqual([
      'borrador',
      'publicado',
    ]);
  });

  it('marca como obligatorias todas menos el descuento', () => {
    expect(
      esquema?.required,
      'Solo descuento es opcional: usa @ApiPropertyOptional() (o required: false) en esa propiedad.',
    ).toEqual(['nombre', 'precio', 'etiquetas', 'estado']);
  });
});
