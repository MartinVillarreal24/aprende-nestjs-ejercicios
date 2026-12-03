import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const { scripts } = JSON.parse(
  readFileSync(new URL('./scripts.json', import.meta.url), 'utf8'),
);

describe('ajustar-scripts: scripts.json', () => {
  it('build compila con la CLI de Nest', () => {
    expect(scripts.build, '"build" debería ser "nest build".').toBe('nest build');
  });

  it('start:dev recompila y reinicia al guardar', () => {
    expect(scripts['start:dev'], '"start:dev" debería ser "nest start --watch".').toBe('nest start --watch');
  });

  it('start:debug combina depuración y vigilancia', () => {
    expect(scripts['start:debug'], '"start:debug" debería ser "nest start --debug --watch".').toBe('nest start --debug --watch');
  });

  it('start:prod ejecuta el código ya compilado con Node', () => {
    expect(scripts['start:prod'], '"start:prod" debería ser "node dist/main": en producción no se compila.').toBe('node dist/main');
  });

  it('start sigue siendo "nest start"', () => {
    expect(scripts.start, 'No cambies "start": debe seguir siendo "nest start".').toBe('nest start');
  });
});
