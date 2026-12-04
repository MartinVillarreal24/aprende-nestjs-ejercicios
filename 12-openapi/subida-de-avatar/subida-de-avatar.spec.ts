import { Test } from '@nestjs/testing';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('subida-de-avatar', () => {
  let cuerpo: any;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();
    const documento: any = SwaggerModule.createDocument(app, new DocumentBuilder().build());
    cuerpo = documento.paths['/avatares']?.post?.requestBody;
    await app.close();
  });

  it('el cuerpo se envía como multipart/form-data', () => {
    expect(
      Object.keys(cuerpo?.content ?? {}),
      'El cuerpo debería declararse solo como multipart/form-data: usa @ApiConsumes y @ApiBody.',
    ).toEqual(['multipart/form-data']);
  });

  it('el campo archivo es binario y obligatorio', () => {
    const esquema = cuerpo?.content?.['multipart/form-data']?.schema;

    expect(esquema?.properties?.archivo, 'archivo debería ser { type: "string", format: "binary" }.').toEqual({ type: 'string', format: 'binary' });
    expect(esquema?.required, 'archivo debería ser el único campo obligatorio.').toEqual(['archivo']);
  });

  it('acepta una descripción de texto', () => {
    expect(
      cuerpo?.content?.['multipart/form-data']?.schema?.properties?.descripcion,
      'descripcion debería ser un campo de texto: { type: "string" }.',
    ).toEqual({ type: 'string' });
  });
});
