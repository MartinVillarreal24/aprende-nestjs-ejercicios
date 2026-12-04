import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const config = JSON.parse(
  readFileSync(new URL('./tsconfig.paths.json', import.meta.url), 'utf8'),
);
const paths = config.compilerOptions?.paths ?? {};

describe('alias-de-libreria', () => {
  it('mantiene los alias de la librería comun', () => {
    expect(
      paths['@app/comun'],
      'No borres el alias "@app/comun": sigue apuntando a ./libs/comun/src/index.ts.',
    ).toEqual(['./libs/comun/src/index.ts']);
    expect(paths['@app/comun/*']).toEqual(['./libs/comun/src/*']);
  });

  it('añade el alias principal de la librería formato con el prefijo @tienda', () => {
    expect(
      paths['@tienda/formato'],
      'Añade "@tienda/formato": ["./libs/formato/src/index.ts"]: el alias sin barra apunta al index.ts de la librería.',
    ).toEqual(['./libs/formato/src/index.ts']);
  });

  it('añade el alias con comodín para importar archivos sueltos', () => {
    expect(
      paths['@tienda/formato/*'],
      'Añade "@tienda/formato/*": ["./libs/formato/src/*"] para poder importar archivos concretos.',
    ).toEqual(['./libs/formato/src/*']);
  });

  it('no deja ningún otro alias', () => {
    expect(
      Object.keys(paths).sort(),
      'Debe haber exactamente cuatro alias: dos por librería.',
    ).toEqual([
      '@app/comun',
      '@app/comun/*',
      '@tienda/formato',
      '@tienda/formato/*',
    ]);
  });
});
