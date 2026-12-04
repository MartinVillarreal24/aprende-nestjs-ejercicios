import type { EventEmitter } from 'node:events';

// What the function needs from the application and from the HTTP server.
export interface AplicacionCerrable {
  close(): Promise<void>;
}

// Exercise: close the application when nothing has happened for `ms`
// milliseconds. The server emits 'request' with (peticion, respuesta) for each
// request, and the response emits 'close' when it is over.
//   - Start counting as soon as this function is called.
//   - A new request cancels the pending timer.
//   - When a response closes, start counting again.
//   - While some request is still open, never close, even if `ms` has passed;
//     check again `ms` later.
//   - Close once: calling app.close() a second time is a bug.
export function cerrarSiInactivo(
  app: AplicacionCerrable,
  servidor: EventEmitter,
  ms: number,
): void {
  let abiertas = 0;
  let cerrada = false;
  let temporizador: NodeJS.Timeout | undefined;

  const armar = () => {
    clearTimeout(temporizador);
    temporizador = setTimeout(() => {
      if (abiertas > 0) {
        armar();
        return;
      }
      if (!cerrada) {
        cerrada = true;
        void app.close();
      }
    }, ms);
  };

  servidor.on('request', (_peticion: unknown, respuesta: EventEmitter) => {
    abiertas++;
    clearTimeout(temporizador);
    respuesta.on('close', () => {
      abiertas--;
      armar();
    });
  });

  armar();
}
