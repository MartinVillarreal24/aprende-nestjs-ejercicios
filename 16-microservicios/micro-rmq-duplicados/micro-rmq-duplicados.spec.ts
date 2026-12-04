import { describe, expect, it, vi } from 'vitest';
import { ProcesadorUnico } from './duplicados.js';

const lento = (ms = 30) => new Promise<void>((resolve) => setTimeout(resolve, ms));

describe('micro-rmq-duplicados', () => {
  it('procesa un id nuevo y devuelve true', async () => {
    const trabajo = vi.fn(async () => {});
    expect(await new ProcesadorUnico().procesar('a', trabajo), 'Un id nuevo debe procesarse y devolver true.').toBe(true);
    expect(trabajo).toHaveBeenCalledTimes(1);
  });

  it('ignora la segunda entrega de un id ya procesado', async () => {
    const p = new ProcesadorUnico();
    const trabajo = vi.fn(async () => {});
    await p.procesar('a', trabajo);
    expect(await p.procesar('a', trabajo), 'Un id repetido no debe procesarse otra vez: devuelve false.').toBe(false);
    expect(trabajo, 'El trabajo debe ejecutarse una sola vez.').toHaveBeenCalledTimes(1);
  });

  it('ignora una segunda entrega que llega mientras la primera sigue en curso', async () => {
    const p = new ProcesadorUnico();
    const trabajo = vi.fn(() => lento());
    const resultados = await Promise.all([p.procesar('a', trabajo), p.procesar('a', trabajo)]);
    expect(trabajo, 'Dos entregas simultáneas del mismo id deben ejecutar el trabajo una sola vez: marca el id antes de esperar.').toHaveBeenCalledTimes(1);
    expect(resultados.sort()).toEqual([false, true]);
  });

  it('distintos ids no se molestan entre sí', async () => {
    const p = new ProcesadorUnico();
    const trabajo = vi.fn(async () => {});
    await Promise.all([p.procesar('a', trabajo), p.procesar('b', trabajo)]);
    expect(trabajo).toHaveBeenCalledTimes(2);
  });

  it('si el trabajo falla, el id se puede reintentar', async () => {
    const p = new ProcesadorUnico();
    const roto = vi.fn(async () => {
      throw new Error('falló');
    });
    await expect(p.procesar('a', roto), 'El error del trabajo debe llegar a quien llama.').rejects.toThrow('falló');
    const bien = vi.fn(async () => {});
    expect(await p.procesar('a', bien), 'Tras un fallo, el id no debe quedar marcado como hecho.').toBe(true);
    expect(bien).toHaveBeenCalledTimes(1);
  });
});
