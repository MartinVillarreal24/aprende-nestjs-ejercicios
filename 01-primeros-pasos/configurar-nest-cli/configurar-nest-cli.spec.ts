import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const config = JSON.parse(
  readFileSync(new URL('./nest-cli.json', import.meta.url), 'utf8'),
);

describe('configurar-nest-cli: nest-cli.json', () => {
  it('apunta al código en la carpeta src', () => {
    expect(config.sourceRoot, 'sourceRoot debería ser "src", la carpeta donde vive tu código.').toBe('src');
  });

  it('borra dist antes de cada compilación', () => {
    expect(
      config.compilerOptions?.deleteOutDir,
      'compilerOptions.deleteOutDir debería ser true para no dejar archivos viejos en dist.',
    ).toBe(true);
  });

  it('copia los .txt a dist y los vigila', () => {
    expect(
      config.compilerOptions?.assets,
      'compilerOptions.assets debería ser una lista con el patrón "**/*.txt".',
    ).toEqual(['**/*.txt']);
    expect(config.compilerOptions?.watchAssets, 'compilerOptions.watchAssets debería ser true.').toBe(true);
  });

  it('conserva la colección de schematics', () => {
    expect(config.collection, 'No cambies "collection": debe seguir siendo "@nestjs/schematics".').toBe('@nestjs/schematics');
  });
});
