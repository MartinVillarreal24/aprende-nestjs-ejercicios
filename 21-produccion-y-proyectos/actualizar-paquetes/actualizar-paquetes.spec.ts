import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const paquetes = JSON.parse(readFileSync(new URL('./paquetes.json', import.meta.url), 'utf8')) as {
  type?: string;
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
  engines: { node: string };
};

describe('actualizar-paquetes: paquetes.json', () => {
  it('todos los paquetes de Nest están en la versión 12', () => {
    const nest = { ...paquetes.dependencies, ...paquetes.devDependencies };
    for (const nombre of ['@nestjs/common', '@nestjs/core', '@nestjs/platform-express', '@nestjs/testing', '@nestjs/cli', '@nestjs/schematics']) {
      expect(nest[nombre], `${nombre} debería pedir la versión 12 (por ejemplo "^12.0.0"). Todos los paquetes de Nest comparten número mayor.`).toMatch(/^\^12\./);
    }
  });

  it('TypeScript es el 6, que exigen el CLI y los esquemas 12', () => {
    expect(paquetes.devDependencies.typescript, 'typescript debería ser "^6.0.0".').toMatch(/^\^6\./);
  });

  it('el proyecto es ESM', () => {
    expect(paquetes.type, 'Añade "type": "module" para que Node trate los archivos como módulos ES.').toBe('module');
  });

  it('el motor de Node cumple el mínimo de Nest 12', () => {
    const minimo = paquetes.engines.node.replace(/^[^\d]*/, '').split('.').map(Number);
    const [mayor, menor = 0] = minimo;
    const sirve = (mayor === 20 && menor >= 19) || (mayor === 22 && menor >= 12) || mayor > 22;
    expect(sirve, `engines.node ("${paquetes.engines.node}") debería exigir Node 20.19 o superior, o 22.12 o superior en la línea 22.`).toBe(true);
  });

  it('no pierde lo que ya estaba bien', () => {
    expect(paquetes.dependencies.rxjs).toMatch(/^\^7\./);
    expect(paquetes.dependencies['reflect-metadata']).toBeDefined();
  });
});
