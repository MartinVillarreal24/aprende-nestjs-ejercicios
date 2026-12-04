import { Test } from '@nestjs/testing';
import { beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';
import { crearDocumento } from './documento.js';

describe('prefijo-y-globales', () => {
  let documento: any;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    app.setGlobalPrefix('v1');
    await app.init();
    documento = crearDocumento(app);
    await app.close();
  });

  it('las rutas salen sin el prefijo global', () => {
    expect(
      Object.keys(documento.paths),
      'El documento debería listar /productos y no /v1/productos: usa la opción ignoreGlobalPrefix.',
    ).toEqual(['/productos']);
  });

  it('todas las operaciones llevan la cabecera X-Tenant', () => {
    for (const metodo of ['get', 'post']) {
      const cabecera = documento.paths['/productos']?.[metodo]?.parameters?.find((p: any) => p.name === 'X-Tenant');

      expect(cabecera?.required, `La operación ${metodo.toUpperCase()} debería exigir la cabecera X-Tenant: usa addGlobalParameters.`).toBe(true);
    }
  });

  it('todas las operaciones documentan el 500', () => {
    for (const metodo of ['get', 'post']) {
      expect(
        documento.paths['/productos']?.[metodo]?.responses?.['500']?.description,
        `La operación ${metodo.toUpperCase()} debería documentar un 500 "Error interno": usa addGlobalResponse.`,
      ).toBe('Error interno');
    }
  });
});
