import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';
import { WebSocket, type WebSocketServer } from 'ws';
import { crearServidor } from './servidor.js';

describe('difundir-a-todos', () => {
  const abiertos: Array<WebSocket | WebSocketServer> = [];

  afterEach(() => {
    for (const recurso of abiertos.splice(0)) {
      if (recurso instanceof WebSocket) recurso.terminate();
      else recurso.close();
    }
  });

  async function conectarVarios(cantidad: number): Promise<WebSocket[]> {
    const servidor = crearServidor();
    abiertos.push(servidor);
    await new Promise((resolve) => servidor.once('listening', resolve));
    const { port } = servidor.address() as AddressInfo;
    const sockets: WebSocket[] = [];
    for (let i = 0; i < cantidad; i++) {
      const socket = new WebSocket(`ws://127.0.0.1:${port}`);
      abiertos.push(socket);
      await new Promise((resolve) => socket.once('open', resolve));
      sockets.push(socket);
    }
    return sockets;
  }

  function recibidos(socket: WebSocket): string[] {
    const lista: string[] = [];
    socket.on('message', (datos) => lista.push(datos.toString()));
    return lista;
  }

  const pausa = (ms = 200) => new Promise((resolve) => setTimeout(resolve, ms));

  it('entrega el mensaje a los demás clientes', async () => {
    const [ana, luis, eva] = await conectarVarios(3);
    const deLuis = recibidos(luis);
    const deEva = recibidos(eva);

    ana.send('hola a todos');
    await pausa();

    expect(deLuis, 'Luis debería recibir "hola a todos".').toEqual(['hola a todos']);
    expect(deEva, 'Eva debería recibir "hola a todos".').toEqual(['hola a todos']);
  });

  it('no devuelve el mensaje a quien lo envió', async () => {
    const [ana, luis] = await conectarVarios(2);
    const deAna = recibidos(ana);
    recibidos(luis);

    ana.send('hola');
    await pausa();

    expect(deAna, 'Quien envía el mensaje no debería recibirlo de vuelta.').toEqual([]);
  });
});
