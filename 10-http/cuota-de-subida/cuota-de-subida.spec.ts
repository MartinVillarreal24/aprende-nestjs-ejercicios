import { NestFactory } from '@nestjs/core';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ArchivosModule, CUOTA_BYTES, disco } from './archivos.js';
import { crearPng } from './png.js';

describe('cuota-de-subida: POST /archivos', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await NestFactory.create(ArchivosModule, { logger: false });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const subir = (usuario: string, tamano: number) =>
    request(app.getHttpServer()).post('/archivos').set('x-user', usuario).attach('archivo', crearPng(tamano), 'imagen.png');

  it('acepta archivos mientras quepan en la cuota', async () => {
    const res = await subir('ana', 1900);
    expect(res.status).toBe(201);
    expect(res.body.tamano).toBe(1900);
    expect((await subir('ana', 1900)).status).toBe(201);
  });

  it('rechaza con 413 el archivo que supera la cuota y borra sus bytes', async () => {
    // Ana already uses 3800 of CUOTA_BYTES (5000): 1900 more would make 5700.
    expect(CUOTA_BYTES).toBe(5000);
    const antes = disco.keys().length;
    const res = await subir('ana', 1900);
    expect(res.status, 'Con 3800 bytes usados, un archivo de 1900 supera la cuota de 5000: debería responder 413.').toBe(413);
    expect(disco.keys().length, 'El archivo rechazado no debería quedarse en el disco: bórralo con this.almacen.delete(archivo.key).').toBe(antes);
  });

  it('la cuota es de cada usuario', async () => {
    const res = await subir('luis', 1900);
    expect(res.status, 'Luis no ha usado nada: su archivo debería aceptarse.').toBe(201);
  });

  it('borrar un archivo libera su espacio', async () => {
    const lista = await request(app.getHttpServer()).get('/archivos').set('x-user', 'ana');
    const id = lista.body[0].id;
    expect((await request(app.getHttpServer()).delete(`/archivos/${id}`).set('x-user', 'ana')).status).toBe(204);
    const res = await subir('ana', 1900);
    expect(res.status, 'Después de borrar uno, vuelve a caber un archivo de 1900 bytes.').toBe(201);
  });
});
