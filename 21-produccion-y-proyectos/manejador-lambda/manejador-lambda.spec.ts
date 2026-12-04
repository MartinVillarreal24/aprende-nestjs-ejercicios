import { beforeEach, describe, expect, it } from 'vitest';
import { construcciones, crearManejador } from './manejador.js';

describe('manejador-lambda: crearManejador', () => {
  beforeEach(() => {
    construcciones.total = 0;
  });

  it('responde con el saludo en el formato de la plataforma', async () => {
    const manejador = crearManejador();
    const respuesta = await manejador({ nombre: 'Ana' });
    expect(respuesta.statusCode).toBe(200);
    expect(JSON.parse(respuesta.body), 'El cuerpo debería ser el JSON del saludo: {"mensaje":"Hola, Ana"}.').toEqual({ mensaje: 'Hola, Ana' });
  });

  it('arranca Nest una sola vez aunque haya varias invocaciones seguidas', async () => {
    const manejador = crearManejador();
    await manejador({ nombre: 'Ana' });
    await manejador({ nombre: 'Luis' });
    await manejador({ nombre: 'Eva' });
    expect(
      construcciones.total,
      'Tres invocaciones deberían compartir un solo arranque (un contenedor caliente). Guarda el arranque fuera de la función que atiende cada petición.',
    ).toBe(1);
  });

  it('arranca una sola vez aunque las invocaciones lleguen a la vez', async () => {
    const manejador = crearManejador();
    const respuestas = await Promise.all([manejador({ nombre: 'A' }), manejador({ nombre: 'B' }), manejador({ nombre: 'C' })]);
    expect(respuestas.map((r) => JSON.parse(r.body).mensaje)).toEqual(['Hola, A', 'Hola, B', 'Hola, C']);
    expect(
      construcciones.total,
      'Si guardas la aplicación ya terminada, dos peticiones simultáneas arrancan dos veces. Guarda la promesa del arranque.',
    ).toBe(1);
  });
});
