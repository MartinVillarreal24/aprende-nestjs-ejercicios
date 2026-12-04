import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const config = JSON.parse(
  readFileSync(new URL('./nest-cli.json', import.meta.url), 'utf8'),
);

describe('declarar-monorepo', () => {
  it('activa el modo monorepo con tienda como proyecto por defecto', () => {
    expect(
      config.monorepo,
      'Añade "monorepo": true en la raíz de nest-cli.json.',
    ).toBe(true);
    expect(
      config.root,
      '"root" es el proyecto por defecto: debería ser "apps/tienda".',
    ).toBe('apps/tienda');
    expect(
      config.sourceRoot,
      '"sourceRoot" de la raíz debería apuntar a la carpeta src del proyecto por defecto: "apps/tienda/src".',
    ).toBe('apps/tienda/src');
  });

  it('declara la aplicación tienda', () => {
    expect(
      config.projects?.tienda,
      'Falta projects.tienda con "type": "application", "root", "entryFile" y "sourceRoot".',
    ).toMatchObject({
      type: 'application',
      root: 'apps/tienda',
      entryFile: 'main',
      sourceRoot: 'apps/tienda/src',
    });
  });

  it('declara la librería comun', () => {
    expect(
      config.projects?.comun,
      'Falta projects.comun: una librería tiene "type": "library", "entryFile": "index" y vive en libs/comun.',
    ).toMatchObject({
      type: 'library',
      root: 'libs/comun',
      entryFile: 'index',
      sourceRoot: 'libs/comun/src',
    });
  });

  it('compila con tsc en lugar de Rspack', () => {
    expect(
      config.compilerOptions?.builder,
      'Pide el compilador de TypeScript con "builder": "tsc" dentro de compilerOptions.',
    ).toBe('tsc');
    expect(
      config.compilerOptions?.deleteOutDir,
      'Conserva "deleteOutDir": true.',
    ).toBe(true);
  });
});
