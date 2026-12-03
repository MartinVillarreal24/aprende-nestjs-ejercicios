import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { type Socket, io } from 'socket.io-client';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { ConectadosGateway } from './conectados.gateway.js';

function esperar<T>(promesa: Promise<T>, mensaje: string, ms = 1000): Promise<T> {
  let temporizador: NodeJS.Timeout;
  const limite = new Promise<never>((_, rechazar) => {
    temporizador = setTimeout(() => rechazar(new Error(mensaje)), ms);
  });
  return Promise.race([promesa, limite]).finally(() => clearTimeout(temporizador));
}

describe('contador-de-conectados', () => {
  let app: INestApplication;
  let url: string;
  const abiertos: Socket[] = [];

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ providers: [ConectadosGateway] }).compile();
    app = moduleRef.createNestApplication();
    await app.listen(0, '127.0.0.1');
    const { port } = app.getHttpServer().address();
    url = `http://127.0.0.1:${port}`;
  });

  afterEach(() => {
    abiertos.splice(0).forEach((socket) => socket.close());
  });

  afterAll(async () => {
    await app.close();
  });

  async function conectar(ruta = '', opciones: Record<string, unknown> = {}): Promise<Socket> {
    const socket = io(`${url}${ruta}`, { forceNew: true, reconnection: false, ...opciones });
    abiertos.push(socket);
    await esperar(new Promise<void>((resolve) => socket.on('connect', () => resolve())), 'No se pudo conectar: revisa que el gateway esté registrado en providers y que su namespace sea el que usa el cliente.');
    return socket;
  }

  function evento<T = unknown>(socket: Socket, nombre: string, mensaje?: string, ms = 1000): Promise<T> {
    return esperar(new Promise<T>((resolve) => socket.once(nombre, resolve)), mensaje ?? `No llegó el evento "${nombre}" al cliente.`, ms);
  }

  async function sinEvento(socket: Socket, nombre: string, ms = 250): Promise<boolean> {
    let llego = false;
    socket.once(nombre, () => (llego = true));
    await new Promise((resolve) => setTimeout(resolve, ms));
    socket.off(nombre);
    return llego;
  }

  function conteo(socket: Socket, esperado: number, mensaje: string): Promise<number> {
    return esperar(
      new Promise<number>((resolve) => {
        socket.on('conectados', (n: number) => {
          if (n === esperado) resolve(n);
        });
      }),
      mensaje,
    );
  }

  it('avisa del número de conectados cuando llega alguien', async () => {
    const ana = await conectar();
    const aviso = conteo(ana, 2, 'Ana no recibió "conectados" con el valor 2 cuando Luis se conectó.');
    await conectar();

    expect(await aviso, 'Con Ana y Luis conectados el número debería ser 2.').toBe(2);
  });

  it('avisa cuando alguien se va', async () => {
    const ana = await conectar();
    const luis = await conectar();
    const aviso = conteo(ana, 1, 'Ana no recibió "conectados" con el valor 1 cuando Luis se fue.');
    luis.close();

    expect(await aviso, 'Al irse Luis solo debería quedar 1 conectado.').toBe(1);
  });
});
