import { describe, expect, it } from 'vitest';
import { createProductSchema, updateProductSchema } from './precios.js';

describe('tienda-precios: esquemas de producto', () => {
  it('crear: limpia el nombre y deja el stock en 0 si falta', () => {
    expect(createProductSchema.parse({ name: '  Taza ', priceCents: 1500 })).toEqual({ name: 'Taza', priceCents: 1500, stock: 0 });
  });

  it('crear: rechaza precios con decimales, cero o negativos', () => {
    for (const priceCents of [19.99, 0, -5]) {
      expect(
        createProductSchema.safeParse({ name: 'Taza', priceCents }).success,
        `El precio ${priceCents} debería rechazarse: es un entero positivo de céntimos.`,
      ).toBe(false);
    }
  });

  it('crear: rechaza nombre vacío, stock negativo o decimal, y claves desconocidas', () => {
    expect(createProductSchema.safeParse({ name: '   ', priceCents: 100 }).success).toBe(false);
    expect(createProductSchema.safeParse({ name: 'x', priceCents: 100, stock: -1 }).success).toBe(false);
    expect(createProductSchema.safeParse({ name: 'x', priceCents: 100, stock: 1.5 }).success).toBe(false);
    expect(createProductSchema.safeParse({ name: 'x', priceCents: 100, role: 'staff' }).success, 'Una clave desconocida debería rechazarse.').toBe(false);
  });

  it('actualizar: devuelve solo lo que se envió, sin rellenar el stock', () => {
    expect(
      updateProductSchema.parse({ priceCents: 2000 }),
      'Actualizar el precio no debe devolver stock: 0. Deriva el esquema de actualización del esquema base, no del de creación.',
    ).toEqual({ priceCents: 2000 });
    expect(updateProductSchema.parse({})).toEqual({});
  });

  it('actualizar: acepta active y mantiene las mismas reglas', () => {
    expect(updateProductSchema.parse({ active: false })).toEqual({ active: false });
    expect(updateProductSchema.safeParse({ priceCents: 10.5 }).success).toBe(false);
    expect(updateProductSchema.safeParse({ stock: -3 }).success).toBe(false);
    expect(updateProductSchema.safeParse({ nombre: 'x' }).success).toBe(false);
  });
});
