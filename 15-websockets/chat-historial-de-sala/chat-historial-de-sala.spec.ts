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

describe('chat-historial-de-sala', () => {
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

  async function escribir(socket: Socket, textos: string[]): Promise<void> {
    for (const texto of textos) {
      const llegado = evento(socket, 'mensaje', `El mensaje "${texto}" no volvió a su sala.`);
      socket.emit('mensaje', texto);
      await llegado;
    }
  }

  it('quien llega después recibe los mensajes anteriores de la sala', async () => {
    const ana = await conectar('/chat');
    await esperar(ana.emitWithAck('unirse', { nombre: 'ana', sala: 'nest' }), 'El evento "unirse" no recibió respuesta.');
    await escribir(ana, ['hola', 'qué tal']);

    const luis = await conectar('/chat');
    const { historial } = await esperar(luis.emitWithAck('unirse', { nombre: 'luis', sala: 'nest' }), 'El evento "unirse" no recibió respuesta.');

    expect(historial.map((m: { texto: string }) => m.texto), 'Luis debería recibir ["hola", "qué tal"] como historial.').toEqual(['hola', 'qué tal']);
    expect(historial[0].autor, 'Cada mensaje del historial debería llevar su autor.').toBe('ana');
  });

  it('el historial conserva solo los últimos 3 mensajes', async () => {
    const ana = await conectar('/chat');
    await esperar(ana.emitWithAck('unirse', { nombre: 'ana', sala: 'nest' }), 'El evento "unirse" no recibió respuesta.');
    await escribir(ana, ['1', '2', '3', '4', '5']);

    const luis = await conectar('/chat');
    const { historial } = await esperar(luis.emitWithAck('unirse', { nombre: 'luis', sala: 'nest' }), 'El evento "unirse" no recibió respuesta.');

    expect(historial.map((m: { texto: string }) => m.texto), 'Con 5 mensajes escritos solo deberían quedar los 3 últimos: 3, 4 y 5.').toEqual(['3', '4', '5']);
  });

  it('cada sala tiene su propio historial', async () => {
    const ana = await conectar('/chat');
    await esperar(ana.emitWithAck('unirse', { nombre: 'ana', sala: 'nest' }), 'El evento "unirse" no recibió respuesta.');
    await escribir(ana, ['solo para nest']);

    const luis = await conectar('/chat');
    const { historial } = await esperar(luis.emitWithAck('unirse', { nombre: 'luis', sala: 'python' }), 'El evento "unirse" no recibió respuesta.');

    expect(historial, 'La sala "python" no debería ver los mensajes de "nest".').toEqual([]);
  });
});
