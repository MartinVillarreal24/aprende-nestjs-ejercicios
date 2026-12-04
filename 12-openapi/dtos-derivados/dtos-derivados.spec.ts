import { Test } from '@nestjs/testing';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('dtos-derivados', () => {
  let esquemas: any;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();
    esquemas = (SwaggerModule.createDocument(app, new DocumentBuilder().build()) as any).components.schemas;
    await app.close();
  });

  it('ActualizarProductoDto tiene todos los campos y ninguno obligatorio', () => {
    expect(
      Object.keys(esquemas.ActualizarProductoDto?.properties ?? {}),
      'ActualizarProductoDto debería tener los cuatro campos: usa PartialType(CrearProductoDto).',
    ).toEqual(['nombre', 'precio', 'costo', 'descripcion']);
    expect(esquemas.ActualizarProductoDto?.required, 'Ninguno debería ser obligatorio.').toBeUndefined();
  });

  it('ResumenProductoDto solo tiene nombre y precio, obligatorios', () => {
    expect(
      Object.keys(esquemas.ResumenProductoDto?.properties ?? {}),
      'ResumenProductoDto debería tener solo nombre y precio: usa PickType.',
    ).toEqual(['nombre', 'precio']);
    expect(esquemas.ResumenProductoDto?.required, 'nombre y precio deberían seguir siendo obligatorios.').toEqual(['nombre', 'precio']);
  });

  it('ProductoPublicoDto tiene todo menos costo', () => {
    expect(
      Object.keys(esquemas.ProductoPublicoDto?.properties ?? {}),
      'ProductoPublicoDto debería tener nombre, precio y descripcion: usa OmitType.',
    ).toEqual(['nombre', 'precio', 'descripcion']);
  });
});
