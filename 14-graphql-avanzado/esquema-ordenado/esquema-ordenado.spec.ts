import { readFileSync, rmSync } from 'node:fs';
import { Test } from '@nestjs/testing';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule, RUTA_ESQUEMA } from './app.module.js';

describe('esquema-ordenado', () => {
  let sdl = '';

  beforeAll(async () => {
    rmSync(RUTA_ESQUEMA, { force: true });
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();
    await app.close();
    sdl = readFileSync(RUTA_ESQUEMA, 'utf8');
  });

  afterAll(() => {
    rmSync(RUTA_ESQUEMA, { force: true });
  });

  it('escribe el archivo del esquema al arrancar', () => {
    expect(sdl, 'El archivo del esquema debería contener el tipo Ciudad.').toContain('type Ciudad');
  });

  it('ordena los campos de un tipo alfabéticamente', () => {
    expect(
      sdl,
      'Los campos de Ciudad deberían salir como habitantes, nombre, pais (activa sortSchema).',
    ).toContain('type Ciudad {\n  habitantes: Int!\n  nombre: String!\n  pais: String!\n}');
  });

  it('ordena también los tipos', () => {
    expect(sdl.indexOf('type Ciudad'), 'Ciudad debería aparecer antes que Query.').toBeLessThan(sdl.indexOf('type Query'));
  });
});
