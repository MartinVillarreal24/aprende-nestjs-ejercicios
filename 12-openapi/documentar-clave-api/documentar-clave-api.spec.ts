import { Test } from '@nestjs/testing';
import { SwaggerModule } from '@nestjs/swagger';
import { beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';
import { crearConfiguracion } from './documento.js';

describe('documentar-clave-api', () => {
  let documento: any;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();
    documento = SwaggerModule.createDocument(app, crearConfiguracion());
    await app.close();
  });

  it('declara la clave de API en la cabecera X-Api-Key', () => {
    expect(
      documento.components.securitySchemes?.clave,
      'Debería existir el esquema "clave": { type: "apiKey", name: "X-Api-Key", in: "header" }. Usa addApiKey(opciones, "clave").',
    ).toEqual({ type: 'apiKey', name: 'X-Api-Key', in: 'header' });
  });

  it('la exige en todo el documento', () => {
    expect(
      documento.security,
      'El documento debería exigir "clave" en todas las rutas: usa addSecurityRequirements("clave").',
    ).toEqual([{ clave: [] }]);
  });
});
