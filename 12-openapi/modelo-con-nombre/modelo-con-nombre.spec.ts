import { Test } from '@nestjs/testing';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('modelo-con-nombre', () => {
  let documento: any;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();
    documento = SwaggerModule.createDocument(app, new DocumentBuilder().build());
    await app.close();
  });

  it('el esquema se publica con el nombre "Cuenta" y su descripción', () => {
    const esquema = documento.components.schemas.Cuenta;

    expect(esquema, 'Debería existir el esquema "Cuenta": usa @ApiSchema({ name: "Cuenta" }) en la clase.').toBeDefined();
    expect(esquema?.description, 'La descripción debería ser "Una cuenta de usuario".').toBe('Una cuenta de usuario');
    expect(documento.components.schemas.CuentaEntity, 'No debería quedar un esquema con el nombre de la clase.').toBeUndefined();
  });

  it('la clave interna no aparece', () => {
    expect(
      Object.keys(documento.components.schemas.Cuenta?.properties ?? {}),
      'Las propiedades deberían ser id y email: oculta claveInterna con @ApiHideProperty().',
    ).toEqual(['id', 'email']);
  });

  it('el id es solo de lectura', () => {
    expect(
      documento.components.schemas.Cuenta?.properties?.id?.readOnly,
      'id debería llevar readOnly: true: usa @ApiResponseProperty() en lugar de @ApiProperty().',
    ).toBe(true);
  });
});
