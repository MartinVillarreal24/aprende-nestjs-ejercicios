import { describe, expect, it } from 'vitest';
import { BaseDeDatos, listarControladores } from './grafo.js';

describe('controladores-sin-ejecutar', () => {
  it('lista los controladores ordenados', async () => {
    const nombres = await listarControladores();

    expect(
      nombres,
      'Debería devolver ["TareasController", "UsuariosController"]: lee los nodos de tipo "controller" del grafo serializado.',
    ).toEqual(['TareasController', 'UsuariosController']);
  });

  it('no ejecuta ningún constructor', async () => {
    BaseDeDatos.conexiones = 0;

    await listarControladores();

    expect(
      BaseDeDatos.conexiones,
      'BaseDeDatos no debería haberse construido: crea la aplicación con { snapshot: true, preview: true }, que omite los constructores.',
    ).toBe(0);
  });
});
