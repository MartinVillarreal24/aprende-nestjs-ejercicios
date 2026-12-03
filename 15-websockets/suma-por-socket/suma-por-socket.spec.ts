import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { type Socket, io } from 'socket.io-client';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { CalculadoraGateway } from './calculadora.gateway.js';

function esperar<T>(promesa: Promise<T>, mensaje: string, ms = 1000): Promise<T> {
  let temporizador: NodeJS.Timeout;
  const limite = new Promise<never>((_, rechazar) => {
    temporizador = setTimeout(() => rechazar(new Error(mensaje)), ms);
  });
  return Promise.race([promesa, limite]).finally(() => clearTimeout(temporizador));
}

describe('suma-por-socket', () => {
  let app: INestApplication;
  let url: string;
  const abiertos: Socket[] = [];

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ providers: [CalculadoraGateway] }).compile();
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

  it('suma los dos números que llegan en el mensaje', async () => {
    const socket = await conectar();
    const respuesta = await esperar(socket.emitWithAck('sumar', { a: 2, b: 3 }), 'El evento "sumar" no recibió respuesta.');

    expect(respuesta, '{ a: 2, b: 3 } debería dar 5.').toBe(5);
  });

  it('también suma números negativos', async () => {
    const socket = await conectar();
    const respuesta = await esperar(socket.emitWithAck('sumar', { a: -4, b: 1 }), 'El evento "sumar" no recibió respuesta.');

    expect(respuesta, '{ a: -4, b: 1 } debería dar -3.').toBe(-3);
  });

  it('"mi-id" devuelve el id del socket que preguntó', async () => {
    const socket = await conectar();
    const respuesta = await esperar(socket.emitWithAck('mi-id'), 'El evento "mi-id" no recibió respuesta: usa @ConnectedSocket() y devuelve client.id.');

    expect(respuesta, 'Debería devolver el mismo id que ve el cliente (socket.id).').toBe(socket.id);
  });
});
