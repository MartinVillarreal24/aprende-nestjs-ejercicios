import { Test } from '@nestjs/testing';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('extensiones-y-ocultos', () => {
  let paths: any;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();
    paths = (SwaggerModule.createDocument(app, new DocumentBuilder().build()) as any).paths;
    await app.close();
  });

  it('añade la extensión x-rate-limit a los reportes', () => {
    expect(
      paths['/utiles/reportes']?.get?.['x-rate-limit'],
      'GET /utiles/reportes debería llevar x-rate-limit con { porMinuto: 10 }: usa @ApiExtension (el nombre empieza por x-).',
    ).toEqual({ porMinuto: 10 });
  });

  it('marca como obsoleta la ruta antigua', () => {
    expect(paths['/utiles/antiguo']?.get?.deprecated, 'GET /utiles/antiguo debería estar marcada como deprecated: usa @ApiOperation.').toBe(true);
  });

  it('oculta la ruta de depuración pero deja las demás', () => {
    expect(
      Object.keys(paths).sort(),
      'El documento debería tener /utiles/antiguo y /utiles/reportes, y no /utiles/depuracion: usa @ApiExcludeEndpoint.',
    ).toEqual(['/utiles/antiguo', '/utiles/reportes']);
  });
});
