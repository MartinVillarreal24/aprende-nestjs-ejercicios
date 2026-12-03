import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const config = JSON.parse(readFileSync(new URL('./nest-cli.json', import.meta.url), 'utf8'));
const plugins: unknown[] = config.compilerOptions?.plugins ?? [];
const pluginGraphql = plugins.find(
  (plugin): plugin is { name: string; options?: Record<string, unknown> } =>
    typeof plugin === 'object' && plugin !== null && (plugin as { name?: string }).name === '@nestjs/graphql',
);

describe('plugin-graphql-en-la-cli: nest-cli.json', () => {
  it('registra el plugin @nestjs/graphql con opciones', () => {
    expect(
      pluginGraphql,
      'compilerOptions.plugins debería incluir un objeto { "name": "@nestjs/graphql", "options": { ... } }.',
    ).toBeDefined();
  });

  it('convierte los comentarios en descripciones', () => {
    expect(pluginGraphql?.options?.introspectComments, 'Activa options.introspectComments con true.').toBe(true);
  });

  it('reconoce los archivos .modelo.ts y .entrada.ts', () => {
    expect(
      pluginGraphql?.options?.typeFileNameSuffix,
      'options.typeFileNameSuffix debería ser [".modelo.ts", ".entrada.ts"].',
    ).toEqual(['.modelo.ts', '.entrada.ts']);
  });

  it('conserva el resto de la configuración', () => {
    expect(config.compilerOptions.deleteOutDir, 'No quites deleteOutDir.').toBe(true);
    expect(config.sourceRoot).toBe('src');
  });
});
