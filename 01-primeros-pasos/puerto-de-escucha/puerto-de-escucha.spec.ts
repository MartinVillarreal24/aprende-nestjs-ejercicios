import { describe, expect, it } from 'vitest';
import { leerPuerto } from './puerto.js';

describe('puerto-de-escucha: leerPuerto', () => {
  it('usa 3000 cuando PORT no está definida', () => {
    expect(leerPuerto(undefined), 'Sin valor (undefined) debería devolver 3000.').toBe(3000);
  });

  it('convierte el texto de PORT en número', () => {
    expect(leerPuerto('8080'), 'Con "8080" debería devolver el número 8080 (no el texto).').toBe(8080);
  });

  it('vuelve a 3000 si el valor no es un puerto válido', () => {
    expect(leerPuerto('abc'), 'Con "abc" no hay puerto válido: debería devolver 3000.').toBe(3000);
    expect(leerPuerto(''), 'Con un texto vacío debería devolver 3000.').toBe(3000);
  });
});
