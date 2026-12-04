import { Module } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PerfilController } from './perfil.controller.js';
import { crearPng } from './png.js';

@Module({ controllers: [PerfilController] })
class AppModule {}

describe('foto-de-perfil: POST /perfil/foto', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const enviar = (contenido: Buffer, nombre: string, campo = 'foto') =>
    request(app.getHttpServer()).post('/perfil/foto').attach(campo, contenido, nombre);

  it('acepta un PNG pequeño', async () => {
    const res = await enviar(crearPng(), 'yo.png');
    expect(res.status, 'Un PNG de 68 bytes debería aceptarse (201). Usa FileInterceptor(\'foto\') y @UploadedFile().').toBe(201);
    expect(res.body, 'Debería devolver { nombre: \'yo.png\', tamano: 68 }.').toEqual({ nombre: 'yo.png', tamano: 68 });
  });

  it('rechaza un PNG demasiado grande', async () => {
    const res = await enviar(crearPng(2000), 'grande.png');
    expect(res.status, 'Un archivo de 2000 bytes debería rechazarse con 400. Usa MaxFileSizeValidator({ maxSize: 1000 }).').toBe(400);
  });

  it('rechaza lo que no es un PNG aunque se llame .png', async () => {
    const res = await enviar(Buffer.from('esto es texto, no una imagen'), 'falso.png');
    expect(res.status, 'Un texto con nombre .png no es un PNG: 400. Usa FileTypeValidator({ fileType: \'image/png\' }), que mira el contenido.').toBe(400);
  });

  it('rechaza una petición sin archivo', async () => {
    const res = await request(app.getHttpServer()).post('/perfil/foto');
    expect(res.status, 'Sin archivo debería responder 400 (ParseFilePipe lo exige por defecto).').toBe(400);
  });
});
