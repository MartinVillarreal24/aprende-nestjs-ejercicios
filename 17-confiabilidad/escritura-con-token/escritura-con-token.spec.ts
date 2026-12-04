import { describe, expect, it } from 'vitest';
import { Inventario } from './inventario.js';

describe('escritura-con-token', () => {
  it('una escritura con un token nuevo se aplica', () => {
    const inventario = new Inventario();

    expect(inventario.guardar(1, 10)).toBe(true);
    expect(inventario.unidades).toBe(10);
  });

  it('una escritura con un token antiguo se rechaza y no cambia nada', () => {
    const inventario = new Inventario();
    inventario.guardar(2, 10);

    const aplicada = inventario.guardar(1, 99);

    expect(aplicada, 'El titular antiguo (token 1) llega tarde: su escritura debería rechazarse.').toBe(false);
    expect(inventario.unidades, 'Las unidades no deberían haber cambiado: siguen en 10.').toBe(10);
  });

  it('el mismo titular puede escribir varias veces con su token', () => {
    const inventario = new Inventario();

    inventario.guardar(3, 10);
    const segunda = inventario.guardar(3, 20);

    expect(segunda, 'Un token igual al más alto sigue siendo del titular actual: debería aceptarse.').toBe(true);
    expect(inventario.unidades).toBe(20);
  });

  it('un token mayor sustituye al anterior y deja fuera al viejo', () => {
    const inventario = new Inventario();
    inventario.guardar(3, 10);
    inventario.guardar(4, 30);

    expect(inventario.guardar(3, 50), 'Tras ver el token 4, el 3 ya no debería poder escribir.').toBe(false);
    expect(inventario.unidades).toBe(30);
  });
});
