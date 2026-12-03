import { describe, expect, it } from 'vitest';
import { agruparPorInicial } from './agrupar.js';

describe('agruparPorInicial', () => {
  it('agrupa las palabras que empiezan igual', () => {
    expect(agruparPorInicial(['casa', 'cama', 'sol'])).toEqual({
      C: ['casa', 'cama'],
      S: ['sol'],
    });
  });

  it('respeta el orden en que llegan las palabras', () => {
    expect(agruparPorInicial(['sol', 'sal'])).toEqual({ S: ['sol', 'sal'] });
  });

  it('con una lista vacía devuelve un objeto vacío', () => {
    expect(agruparPorInicial([])).toEqual({});
  });
});
