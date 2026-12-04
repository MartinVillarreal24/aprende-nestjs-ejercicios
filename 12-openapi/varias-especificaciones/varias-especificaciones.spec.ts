import { Test } from '@nestjs/testing';
import { beforeAll, describe, expect, it } from 'vitest';
import { AdminModule, AppModule, CatalogoModule } from './app.module.js';
import { crearDocumentos } from './documentos.js';

describe('varias-especificaciones', () => {
  let documentos: ReturnType<typeof crearDocumentos>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();
    documentos = crearDocumentos(app, CatalogoModule, AdminModule);
    await app.close();
  });

  it('el documento público solo incluye el catálogo', () => {
    expect(
      Object.keys(documentos.publico.paths),
      'El documento público debería tener solo /catalogo: pasa { include: [catalogo] } como tercer argumento.',
    ).toEqual(['/catalogo']);
  });

  it('el documento interno solo incluye la administración', () => {
    expect(
      Object.keys(documentos.interno.paths),
      'El documento interno debería tener solo /admin/usuarios: pasa { include: [admin] }.',
    ).toEqual(['/admin/usuarios']);
  });

  it('cada documento conserva su título', () => {
    expect([documentos.publico.info.title, documentos.interno.info.title], 'Los títulos deberían seguir siendo "Pública" e "Interna".').toEqual([
      'Pública',
      'Interna',
    ]);
  });
});
