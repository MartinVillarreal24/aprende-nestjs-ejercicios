import { describe, expect, it } from 'vitest';
import { aplicarDescuento } from './descuento.js';

describe('aplicarDescuento', () => {
  it('aplica un descuento normal', () => {
    expect(aplicarDescuento(200, 25)).toBe(150);
  });

  it('redondea el resultado a dos decimales', () => {
    expect(aplicarDescuento(9.99, 15)).toBe(8.49);
  });

  it('con 0 % deja el precio igual', () => {
    expect(aplicarDescuento(80, 0)).toBe(80);
  });

  it('con 100 % el precio final es 0', () => {
    expect(aplicarDescuento(80, 100)).toBe(0);
  });

  it('rechaza un porcentaje mayor que 100', () => {
    expect(() => aplicarDescuento(80, 101)).toThrow('El porcentaje debe estar entre 0 y 100');
  });

  it('rechaza un porcentaje negativo', () => {
    expect(() => aplicarDescuento(80, -1)).toThrow(RangeError);
  });

  it('rechaza un precio negativo', () => {
    expect(() => aplicarDescuento(-5, 10)).toThrow('El precio no puede ser negativo');
  });
});
