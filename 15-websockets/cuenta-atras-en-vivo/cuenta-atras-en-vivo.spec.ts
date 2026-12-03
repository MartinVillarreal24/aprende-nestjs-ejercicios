import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { type Socket, io } from 'socket.io-client';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { CuentaGateway } from './cuenta.gateway.js';

function esperar<T>(promesa: Promise<T>, mensaje: string, ms = 1000): Promise<T> {
  let temporizador: NodeJS.Timeout;
  const limite = new Promise<never>((_, rechazar) => {
    temporizador = setTimeout(() => rechazar(new Error(mensaje)), ms);
  });
  return Promise.race([promesa, limite]).finally(() => clearTimeout(temporizador));
}

describe('cuenta-atras-en-vivo', () => {
  let app: INestApplication;
  let url: string;
  const abiertos: Socket[] = [];

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ providers: [CuentaGateway] }).compile();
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

  function recoger(socket: Socket, cuantos: number): Promise<number[]> {
    const valores: number[] = [];
    return esperar(
      new Promise<number[]>((resolve) => {
        socket.on('tick', (valor: number) => {
          valores.push(valor);
          if (valores.length === cuantos) resolve(valores);
        });
      }),
      `Se esperaban ${cuantos} eventos "tick" y no llegaron a tiempo.`,
    );
  }

  it('emite un "tick" por cada número, de n a 1', async () => {
    const socket = await conectar();
    const ticks = recoger(socket, 3);
    socket.emit('cuenta-atras', 3);

    expect(await ticks, 'Con n = 3 deberías emitir "tick" con 3, 2 y 1.').toEqual([3, 2, 1]);
  });

  it('se detiene al llegar a 1', async () => {
    const socket = await conectar();
    const ticks = recoger(socket, 2);
    socket.emit('cuenta-atras', 2);
    await ticks;
    const extra = await sinEvento(socket, 'tick');

    expect(extra, 'Con n = 2 no debería haber más eventos después del 1.').toBe(false);
  });
});
