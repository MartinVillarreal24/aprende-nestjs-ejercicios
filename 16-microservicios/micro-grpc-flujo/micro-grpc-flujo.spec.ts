import { Subject, lastValueFrom, toArray } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { FlujosController } from './flujos.js';

// No gRPC server here: the handlers are methods that receive and return RxJS streams.
describe('micro-grpc-flujo', () => {
  const controlador = new FlujosController();

  it('listarPorAutor emite un mensaje por cada libro del autor, en orden', async () => {
    const libros = await lastValueFrom(controlador.listarPorAutor({ autor: 'Cortázar' }).pipe(toArray()));
    expect(libros.map((l) => l.titulo), 'Debería emitir Rayuela y Bestiario, uno por mensaje.').toEqual(['Rayuela', 'Bestiario']);
  });

  it('listarPorAutor con un autor sin libros termina sin emitir nada', async () => {
    const libros = await lastValueFrom(controlador.listarPorAutor({ autor: 'Nadie' }).pipe(toArray()));
    expect(libros).toEqual([]);
  });

  it('prestar cuenta los mensajes del cliente y responde una sola vez al terminar', async () => {
    const entrada = new Subject<{ libroId: number }>();
    const respuestas: Array<{ total: number }> = [];
    const salida = controlador.prestar(entrada.asObservable());
    const terminada = lastValueFrom(salida, { defaultValue: undefined });
    salida.subscribe((r) => respuestas.push(r));
    entrada.next({ libroId: 1 });
    entrada.next({ libroId: 3 });
    entrada.next({ libroId: 2 });
    expect(respuestas, 'No respondas antes de que el cliente termine de enviar.').toEqual([]);
    entrada.complete();
    await terminada;
    expect(respuestas, 'Al completar el flujo de entrada, una única respuesta con el total.').toEqual([{ total: 3 }]);
  });
});
