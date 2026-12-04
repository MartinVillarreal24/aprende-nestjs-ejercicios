import { connect } from 'node:net';

/**
 * Writes a packet the way the TCP transport expects it on the wire:
 * the length of the JSON text, a '#', and then the JSON text itself.
 * (The length is what String#length returns, not a byte count.)
 */
export function codificar(paquete: object): string {
  // TODO: build `<length>#<json>`.
  return '';
}

/** Reads one packet written by `codificar` (or by the TCP transport) and returns the object it carries. */
export function decodificar(texto: string): any {
  // TODO: take what follows the first '#' and parse it as JSON.
  return undefined;
}

/** Calls a Nest TCP service without @nestjs/microservices: one request packet, one reply packet. */
export function peticionCruda(puerto: number, pattern: string, data: unknown): Promise<any> {
  return new Promise((resolve, reject) => {
    const socket = connect({ host: '127.0.0.1', port: puerto }, () => {
      socket.write(codificar({ pattern, data, id: 'peticion-1' }));
    });
    socket.once('data', (trozo) => {
      socket.end();
      resolve(decodificar(trozo.toString()));
    });
    socket.setTimeout(1000, () => {
      socket.destroy();
      reject(new Error('El servicio no respondió: revisa que codificar() escriba un paquete válido'));
    });
    socket.once('error', reject);
  });
}
