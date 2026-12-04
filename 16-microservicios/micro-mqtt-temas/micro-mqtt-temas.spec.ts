import { describe, expect, it } from 'vitest';
import { coincide } from './temas.js';

describe('micro-mqtt-temas', () => {
  it('un patrón sin comodines solo coincide con el mismo tema', () => {
    expect(coincide('sensores/cocina/temperatura', 'sensores/cocina/temperatura')).toBe(true);
    expect(coincide('sensores/cocina/temperatura', 'sensores/sala/temperatura'), 'Los niveles distintos no coinciden.').toBe(false);
  });

  it('+ coincide con exactamente un nivel', () => {
    expect(coincide('sensores/+/temperatura', 'sensores/cocina/temperatura'), '+ sustituye un nivel.').toBe(true);
    expect(coincide('sensores/+/temperatura', 'sensores/cocina/arriba/temperatura'), '+ no atraviesa varios niveles.').toBe(false);
    expect(coincide('sensores/+', 'sensores'), '+ exige que el nivel exista.').toBe(false);
    expect(coincide('+/+', 'a/b')).toBe(true);
  });

  it('# coincide con cualquier cantidad de niveles finales, incluso ninguno', () => {
    expect(coincide('sensores/#', 'sensores/cocina/temperatura'), '# acepta varios niveles.').toBe(true);
    expect(coincide('sensores/#', 'sensores/cocina')).toBe(true);
    expect(coincide('sensores/#', 'sensores'), '# también acepta cero niveles: "sensores/#" coincide con "sensores".').toBe(true);
    expect(coincide('#', 'lo/que/sea')).toBe(true);
    expect(coincide('sensores/#', 'alarmas/humo'), 'El prefijo debe coincidir.').toBe(false);
  });

  it('el patrón no puede ser más largo que el tema', () => {
    expect(coincide('a/b/c', 'a/b'), 'Un patrón de tres niveles no coincide con un tema de dos.').toBe(false);
    expect(coincide('a/b', 'a/b/c'), 'Un tema más largo que el patrón (sin #) no coincide.').toBe(false);
  });
});
