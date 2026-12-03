import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { type Socket, io } from 'socket.io-client';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { TemasGateway } from './temas.gateway.js';

function esperar<T>(promesa: Promise<T>, mensaje: string, ms = 1000): Promise<T> {
  let temporizador: NodeJS.Timeout;
  const limite = new Promise<never>((_, rechazar) => {
    temporizador = setTimeout(() => rechazar(new Error(mensaje)), ms);
  });
  return Promise.race([promesa, limite]).finally(() => clearTimeout(temporizador));
}

describe('sala-de-temas', () => {
  let app: INestApplication;
  let url: string;
  const abiertos: Socket[] = [];

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ providers: [TemasGateway] }).compile();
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

  it('entrega la noticia a quien está suscrito al tema', async () => {
    const ana = await conectar();
    const publicador = await conectar();
    await esperar(ana.emitWithAck('suscribir', 'nest'), 'El evento "suscribir" no respondió "ok".');
    const noticia = evento(ana, 'noticia', 'Ana está suscrita a "nest" y no recibió la noticia.');
    publicador.emit('publicar', { tema: 'nest', texto: 'Sale una versión nueva' });

    expect(await noticia, 'La noticia debería llevar el texto publicado.').toBe('Sale una versión nueva');
  });

  it('no la entrega a quien está suscrito a otro tema', async () => {
    const ana = await conectar();
    const luis = await conectar();
    await esperar(ana.emitWithAck('suscribir', 'nest'), 'El evento "suscribir" no respondió.');
    await esperar(luis.emitWithAck('suscribir', 'python'), 'El evento "suscribir" no respondió.');
    const recibida = evento(ana, 'noticia', 'Ana está suscrita a "nest" y no recibió la noticia.');
    const enLuis = sinEvento(luis, 'noticia');
    ana.emit('publicar', { tema: 'nest', texto: 'hola' });
    await recibida;

    expect(await enLuis, 'Luis solo sigue "python": no debería recibir noticias de "nest".').toBe(false);
  });
});
