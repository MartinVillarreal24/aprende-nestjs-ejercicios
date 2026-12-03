import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { type Socket, io } from 'socket.io-client';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { SaludosGateway } from './saludos.gateway.js';

function esperar<T>(promesa: Promise<T>, mensaje: string, ms = 1000): Promise<T> {
  let temporizador: NodeJS.Timeout;
  const limite = new Promise<never>((_, rechazar) => {
    temporizador = setTimeout(() => rechazar(new Error(mensaje)), ms);
  });
  return Promise.race([promesa, limite]).finally(() => clearTimeout(temporizador));
}

describe('envoltorio-con-evento', () => {
  let app: INestApplication;
  let url: string;
  const abiertos: Socket[] = [];

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ providers: [SaludosGateway] }).compile();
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

  it('envuelve la respuesta con el nombre del evento', async () => {
    const socket = await conectar();
    const respuesta = await esperar(socket.emitWithAck('saludar', 'Ana'), 'El evento "saludar" no recibió respuesta.');

    expect(respuesta, 'Deberías devolver { evento: "saludar", datos: "Hola, Ana" }.').toEqual({ evento: 'saludar', datos: 'Hola, Ana' });
  });

  it('usa el nombre del evento que se está atendiendo', async () => {
    const socket = await conectar();
    const respuesta = await esperar(socket.emitWithAck('despedir', 'Ana'), 'El evento "despedir" no recibió respuesta.');

    expect(respuesta, 'Deberías devolver { evento: "despedir", datos: "Adiós, Ana" }.').toEqual({ evento: 'despedir', datos: 'Adiós, Ana' });
  });
});
