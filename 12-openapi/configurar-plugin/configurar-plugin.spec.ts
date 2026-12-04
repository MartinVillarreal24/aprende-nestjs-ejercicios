import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('configurar-plugin', () => {
  const config = JSON.parse(readFileSync(new URL('./nest-cli.json', import.meta.url), 'utf8'));
  const plugin = config.compilerOptions?.plugins?.find((p: any) => p === '@nestjs/swagger' || p?.name === '@nestjs/swagger');

  it('activa el plugin de Swagger en compilerOptions.plugins', () => {
    expect(plugin, 'compilerOptions.plugins debería incluir el plugin "@nestjs/swagger".').toBeDefined();
  });

  it('lo configura con un objeto de opciones', () => {
    expect(
      typeof plugin === 'object' ? plugin.options?.introspectComments : undefined,
      'Usa la forma { "name": "@nestjs/swagger", "options": { ... } } con introspectComments: true para leer los comentarios.',
    ).toBe(true);
  });

  it('analiza también los archivos .entity.ts', () => {
    expect(
      typeof plugin === 'object' ? plugin.options?.dtoFileNameSuffix : undefined,
      'dtoFileNameSuffix debería ser [".dto.ts", ".entity.ts"].',
    ).toEqual(['.dto.ts', '.entity.ts']);
  });

  it('conserva el resto de la configuración', () => {
    expect(config.compilerOptions?.deleteOutDir, 'No borres deleteOutDir.').toBe(true);
    expect(config.sourceRoot, 'No borres sourceRoot.').toBe('src');
  });
});
