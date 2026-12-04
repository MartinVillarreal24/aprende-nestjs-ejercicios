import { Test } from '@nestjs/testing';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('importar-de-swagger', () => {
  let esquema: any;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();
    esquema = (SwaggerModule.createDocument(app, new DocumentBuilder().build()) as any).components.schemas.ActualizarClienteDto;
    await app.close();
  });

  it('el DTO derivado conserva los campos documentados', () => {
    expect(
      Object.keys(esquema?.properties ?? {}),
      'ActualizarClienteDto debería documentar nombre y email. PartialType de @nestjs/mapped-types no copia los metadatos de Swagger: impórtalo de @nestjs/swagger.',
    ).toEqual(['nombre', 'email']);
  });
});
