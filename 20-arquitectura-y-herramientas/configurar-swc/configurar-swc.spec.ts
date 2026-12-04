import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

function leer(archivo: string) {
  return JSON.parse(readFileSync(new URL(archivo, import.meta.url), 'utf8'));
}

describe('configurar-swc', () => {
  it('nest-cli.json compila con SWC usando el archivo .swcrc', () => {
    const { compilerOptions } = leer('./nest-cli.json');

    expect(
      compilerOptions.builder?.type,
      'En compilerOptions, "builder" debe ser un objeto con "type": "swc".',
    ).toBe('swc');
    expect(
      compilerOptions.builder?.options?.swcrcPath,
      'Indica el archivo de configuración de SWC con "options": { "swcrcPath": ".swcrc" }.',
    ).toBe('.swcrc');
  });

  it('nest-cli.json comprueba los tipos, porque SWC no lo hace', () => {
    const { compilerOptions } = leer('./nest-cli.json');

    expect(
      compilerOptions.typeCheck,
      'SWC no comprueba tipos: añade "typeCheck": true dentro de compilerOptions.',
    ).toBe(true);
    expect(compilerOptions.deleteOutDir, 'Conserva deleteOutDir.').toBe(true);
  });

  it('el .swcrc emite los metadatos que Nest necesita para inyectar', () => {
    const { jsc } = leer('./swcrc.json');

    expect(
      jsc.transform?.legacyDecorator,
      'Los decoradores de Nest son los "legacy": deja "legacyDecorator": true.',
    ).toBe(true);
    expect(
      jsc.transform?.decoratorMetadata,
      'Sin "decoratorMetadata": true, SWC no emite los tipos del constructor y Nest no sabe qué inyectar: las dependencias llegan como undefined.',
    ).toBe(true);
  });
});
