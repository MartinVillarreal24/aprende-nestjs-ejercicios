import { Test } from '@nestjs/testing';
import { SwaggerModule } from '@nestjs/swagger';
import { beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';
import { crearConfiguracion } from './documento.js';

describe('documentar-bearer', () => {
  let documento: any;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();
    documento = SwaggerModule.createDocument(app, crearConfiguracion());
    await app.close();
  });

  it('declara el esquema de seguridad "jwt"', () => {
    expect(
      documento.components.securitySchemes?.jwt,
      'Debería existir el esquema "jwt": { type: "http", scheme: "bearer", bearerFormat: "JWT" }. Usa addBearerAuth(opciones, "jwt").',
    ).toEqual({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' });
  });

  it('exige el token solo en /cuenta', () => {
    expect(
      documento.paths['/cuenta']?.get?.security,
      'GET /cuenta debería exigir el esquema "jwt": usa @ApiBearerAuth("jwt") con el mismo nombre.',
    ).toEqual([{ jwt: [] }]);
    expect(documento.paths['/publico']?.get?.security, 'GET /publico no debería exigir nada.').toBeUndefined();
  });
});
