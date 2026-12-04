import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import worker from './worker.js';

describe('worker-delante-de-nest: fetch', () => {
  const original = globalThis.fetch;
  let llamadas: Request[];

  beforeEach(() => {
    llamadas = [];
    // No network: the "origin" is a stub that records what the Worker sent.
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      llamadas.push(input as Request);
      return new Response('desde el origen', { status: 201 });
    }) as typeof fetch;
  });

  afterEach(() => {
    globalThis.fetch = original;
  });

  const env = { API_ORIGIN: 'https://api.ejemplo.com' };

  it('reenvía /api/ al origen conservando la ruta y la consulta', async () => {
    const res = await worker.fetch(new Request('https://www.ejemplo.com/api/tareas?pagina=2'), env);
    expect(llamadas, 'Debería haber una sola llamada al origen.').toHaveLength(1);
    expect(llamadas[0].url, 'La URL del origen debería conservar la ruta y la consulta.').toBe('https://api.ejemplo.com/api/tareas?pagina=2');
    expect(res.status, 'La respuesta del origen debería devolverse tal cual.').toBe(201);
    expect(await res.text()).toBe('desde el origen');
  });

  it('conserva el método, las cabeceras y el cuerpo', async () => {
    await worker.fetch(
      new Request('https://www.ejemplo.com/api/tareas', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: 'Bearer abc' },
        body: JSON.stringify({ titulo: 'x' }),
      }),
      env,
    );
    expect(llamadas[0].method).toBe('POST');
    expect(llamadas[0].headers.get('authorization'), 'La cabecera authorization debe pasar al origen.').toBe('Bearer abc');
    expect(await llamadas[0].text(), 'El cuerpo debe pasar al origen sin cambios.').toBe('{"titulo":"x"}');
  });

  it('toma el origen de env, no de una constante', async () => {
    await worker.fetch(new Request('https://www.ejemplo.com/api/x'), { API_ORIGIN: 'https://otro.ejemplo.net' });
    expect(llamadas[0].url).toBe('https://otro.ejemplo.net/api/x');
  });

  it('responde /ping en el borde y devuelve 404 al resto, sin llamar al origen', async () => {
    const ping = await worker.fetch(new Request('https://www.ejemplo.com/ping'), env);
    expect(await ping.text(), 'GET /ping debería responder "pong".').toBe('pong');
    const otra = await worker.fetch(new Request('https://www.ejemplo.com/otra'), env);
    expect(otra.status, 'Una ruta desconocida debería dar 404.').toBe(404);
    expect(await otra.text()).toBe('No encontrado');
    expect(llamadas, 'Ninguna de estas dos rutas debe llegar al origen.').toHaveLength(0);
  });

  it('no trata /apix como parte de /api/', async () => {
    const res = await worker.fetch(new Request('https://www.ejemplo.com/apix'), env);
    expect(res.status).toBe(404);
    expect(llamadas).toHaveLength(0);
  });
});
