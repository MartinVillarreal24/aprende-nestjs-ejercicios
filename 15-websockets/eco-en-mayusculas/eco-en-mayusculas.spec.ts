import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';
import { WebSocket, type WebSocketServer } from 'ws';
import { crearServidor } from './servidor.js';

describe('eco-en-mayusculas', () => {
  const abiertos: Array<WebSocket | WebSocketServer> = [];

  afterEach(() => {
    for (const recurso of abiertos.splice(0)) {
      if (recurso instanceof WebSocket) recurso.terminate();
      else recurso.close();
    }
  });

  async function conectar(): Promise<WebSocket> {
    const servidor = crearServidor();
    abiertos.push(servidor);
    await new Promise((resolve) => servidor.once('listening', resolve));
    const { port } = servidor.address() as AddressInfo;
    const socket = new WebSocket(`ws://127.0.0.1:${port}`);
    abiertos.push(socket);
    await new Promise((resolve) => socket.once('open', resolve));
    return socket;
  }

  function siguienteMensaje(socket: WebSocket, ms = 1000): Promise<string> {
    return new Promise((resolve, reject) => {
      const temporizador = setTimeout(() => reject(new Error('El servidor no respondió en un segundo: ¿envías la respuesta con socket.send(...)?')), ms);
      socket.once('message', (datos) => {
        clearTimeout(temporizador);
        resolve(datos.toString());
      });
    });
  }

  it('responde con el mismo texto en mayúsculas', async () => {
    const socket = await conectar();
    const respuesta = siguienteMensaje(socket);
    socket.send('hola mundo');

    expect(await respuesta, 'Al enviar "hola mundo" deberías recibir "HOLA MUNDO".').toBe('HOLA MUNDO');
  });

  it('atiende varios mensajes por la misma conexión', async () => {
    const socket = await conectar();
    const primera = siguienteMensaje(socket);
    socket.send('uno');
    expect(await primera, 'El primer mensaje debería volver como "UNO".').toBe('UNO');

    const segunda = siguienteMensaje(socket);
    socket.send('dos');
    expect(await segunda, 'El segundo mensaje de la misma conexión también debería recibir respuesta: "DOS".').toBe('DOS');
  });
});
