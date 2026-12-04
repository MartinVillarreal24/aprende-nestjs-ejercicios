import { Test } from '@nestjs/testing';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('rutas-incluidas', () => {
  let paths: string[];

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();
    const documento = SwaggerModule.createDocument(app, new DocumentBuilder().build(), { onlyIncludeDecoratedEndpoints: true });
    paths = Object.keys(documento.paths).sort();
    await app.close();
  });

  it('solo se documentan las rutas marcadas con @ApiIncludeEndpoint()', () => {
    expect(
      paths,
      'El documento debería tener solo /pedidos y /productos: con onlyIncludeDecoratedEndpoints cada ruta a documentar necesita @ApiIncludeEndpoint().',
    ).toEqual(['/pedidos', '/productos']);
  });
});
