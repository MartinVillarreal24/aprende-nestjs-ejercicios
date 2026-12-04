import { describe, expect, it } from 'vitest';
import { coincide } from './subjects.js';

describe('micro-nats-subjects', () => {
  it('sin comodines, solo coincide el mismo subject', () => {
    expect(coincide('hora.us.este', 'hora.us.este')).toBe(true);
    expect(coincide('hora.us.este', 'hora.us.oeste'), 'Un token distinto no coincide.').toBe(false);
  });

  it('* coincide con exactamente un token', () => {
    expect(coincide('hora.*', 'hora.us'), '* sustituye un token.').toBe(true);
    expect(coincide('hora.*', 'hora.us.este'), '* no atraviesa varios tokens.').toBe(false);
    expect(coincide('hora.*', 'hora'), '* exige que el token exista.').toBe(false);
    expect(coincide('*.us.*', 'hora.us.este')).toBe(true);
  });

  it('> coincide con uno o más tokens finales, pero no con cero', () => {
    expect(coincide('hora.>', 'hora.us')).toBe(true);
    expect(coincide('hora.>', 'hora.us.este'), '> acepta varios tokens.').toBe(true);
    expect(coincide('hora.>', 'hora'), 'A diferencia de MQTT, > exige al menos un token.').toBe(false);
    expect(coincide('>', 'cualquier.cosa')).toBe(true);
    expect(coincide('hora.>', 'fecha.us'), 'El prefijo debe coincidir.').toBe(false);
  });

  it('un patrón más largo que el subject no coincide', () => {
    expect(coincide('a.b.c', 'a.b')).toBe(false);
    expect(coincide('a.b', 'a.b.c')).toBe(false);
  });
});
