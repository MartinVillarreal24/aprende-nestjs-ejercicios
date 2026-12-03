import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { type Socket, io } from 'socket.io-client';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { ChatGateway } from './chat.gateway.js';
import { ChatService } from './chat.service.js';

function esperar<T>(promesa: Promise<T>, mensaje: string, ms = 1000): Promise<T> {
  let temporizador: NodeJS.Timeout;
  const limite = new Promise<never>((_, rechazar) => {
    temporizador = setTimeout(() => rechazar(new Error(mensaje)), ms);
  });
  return Promise.race([promesa, limite]).finally(() => clearTimeout(temporizador));
}

describe('chat-nombre-unico', () => {
  let app: INestApplication;
  let url: string;
  const abiertos: Socket[] = [];

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ providers: [ChatService, ChatGateway] }).compile();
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

  it('deja entrar a la primera persona con un nombre', async () => {
    const ana = await conectar('/chat');
    const respuesta = await esperar(ana.emitWithAck('unirse', { nombre: 'ana', sala: 'nest' }), 'El evento "unirse" no recibió respuesta.');

    expect(respuesta, 'Al unirse a una sala vacía deberías recibir { historial: [] }.').toEqual({ historial: [] });
  });

  it('rechaza un nombre repetido en la misma sala', async () => {
    const primera = await conectar('/chat');
    const segunda = await conectar('/chat');
    await esperar(primera.emitWithAck('unirse', { nombre: 'ana', sala: 'nest' }), 'El evento "unirse" no recibió respuesta.');
    const error = evento<{ message: string }>(segunda, 'exception', 'Un nombre repetido debería provocar el evento "exception" (lanza un WsException).');
    segunda.emit('unirse', { nombre: 'ana', sala: 'nest' });

    expect((await error).message, 'El mensaje debería ser: El nombre "ana" ya está en uso en la sala "nest".').toBe('El nombre "ana" ya está en uso en la sala "nest"');
  });

  it('permite el mismo nombre en otra sala', async () => {
    const primera = await conectar('/chat');
    const segunda = await conectar('/chat');
    await esperar(primera.emitWithAck('unirse', { nombre: 'ana', sala: 'nest' }), 'El evento "unirse" no recibió respuesta.');
    const respuesta = await esperar(segunda.emitWithAck('unirse', { nombre: 'ana', sala: 'python' }), 'El mismo nombre en otra sala debería poder unirse.');

    expect(respuesta, 'En otra sala el nombre "ana" está libre.').toEqual({ historial: [] });
  });
});
