import { Test } from '@nestjs/testing';
import { SwaggerModule } from '@nestjs/swagger';
import { beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';
import { crearConfiguracion } from './documento.js';

describe('documento-de-tienda', () => {
  let documento: ReturnType<typeof SwaggerModule.createDocument>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();
    documento = SwaggerModule.createDocument(app, crearConfiguracion());
    await app.close();
  });

  it('describe la API con título, descripción y versión', () => {
    expect(documento.info.title, 'El título debería ser "API de la tienda": usa setTitle.').toBe('API de la tienda');
    expect(documento.info.description, 'La descripción debería ser "Catálogo y pedidos": usa setDescription.').toBe('Catálogo y pedidos');
    expect(documento.info.version, 'La versión debería ser "1.0": usa setVersion.').toBe('1.0');
  });

  it('declara la etiqueta "productos" con su descripción', () => {
    expect(
      documento.tags,
      'Debería haber una etiqueta "productos" con la descripción "Todo sobre los productos": usa addTag(nombre, descripcion).',
    ).toEqual([{ name: 'productos', description: 'Todo sobre los productos' }]);
  });

  it('declara el servidor de desarrollo', () => {
    expect(
      documento.servers,
      'Debería haber un servidor "http://localhost:3000" con la descripción "Desarrollo": usa addServer(url, descripcion).',
    ).toEqual([{ url: 'http://localhost:3000', description: 'Desarrollo' }]);
  });

  it('documenta la ruta que ya existe', () => {
    expect(Object.keys(documento.paths), 'El documento debería incluir la ruta /productos.').toEqual(['/productos']);
  });
});
