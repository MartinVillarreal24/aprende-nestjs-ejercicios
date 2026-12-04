import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const texto = readFileSync(new URL('./imagen.txt', import.meta.url), 'utf8');
// Without comments, one entry per line.
const lineas = texto
  .split('\n')
  .map((linea) => linea.trim())
  .filter((linea) => linea && !linea.startsWith('#'));
const etapas = lineas.reduce<string[][]>((acc, linea) => {
  if (linea.startsWith('FROM ')) acc.push([]);
  acc.at(-1)?.push(linea);
  return acc;
}, []);
const construccion = etapas[0] ?? [];
const final = etapas.at(-1) ?? [];

describe('imagen-de-produccion: imagen.txt', () => {
  it('tiene dos etapas: una que compila (build) y otra que ejecuta', () => {
    expect(etapas.length, 'Necesitas dos instrucciones FROM: la primera con "AS build" y la segunda para la imagen final.').toBe(2);
    expect(construccion[0], 'La primera etapa debe llamarse build: FROM node:24 AS build.').toMatch(/ AS build$/i);
  });

  it('la etapa de compilación instala con npm ci y compila', () => {
    expect(construccion.some((l) => l === 'RUN npm ci'), 'Instala las dependencias con RUN npm ci (reproduce el lockfile exacto).').toBe(true);
    expect(construccion.some((l) => l === 'RUN npm run build'), 'Compila con RUN npm run build.').toBe(true);
  });

  it('la imagen final solo copia lo compilado, sin instalar ni compilar', () => {
    expect(final.some((l) => /^COPY --from=build .*dist/.test(l)), 'Copia dist desde la etapa build: COPY --from=build /usr/src/app/dist ./dist.').toBe(true);
    expect(final.some((l) => /^COPY --from=build .*node_modules/.test(l)), 'Copia también node_modules (ya sin dependencias de desarrollo) desde build.').toBe(true);
    expect(final.some((l) => /npm (ci|install|run build)/.test(l)), 'La imagen final no debe instalar ni compilar nada: eso ya lo hizo la etapa build.').toBe(false);
  });

  it('la imagen final corre en modo producción y sin ser root', () => {
    expect(final, 'Añade ENV NODE_ENV=production en la imagen final.').toContain('ENV NODE_ENV=production');
    expect(final, 'Añade USER node para no ejecutar la aplicación como root.').toContain('USER node');
  });

  it('arranca con node sobre dist/main, no con npm ni el modo de desarrollo', () => {
    expect(final.at(-1), 'La última instrucción debe ser CMD ["node", "dist/main"].').toBe('CMD ["node", "dist/main"]');
  });
});
