import { Module } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { GaleriaController } from './galeria.controller.js';
import { crearPng } from './png.js';

@Module({ controllers: [GaleriaController] })
class AppModule {}

describe('galeria-con-limite: POST /galeria', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const enviar = (archivos: [Buffer, string][]) => {
    let peticion = request(app.getHttpServer()).post('/galeria');
    for (const [contenido, nombre] of archivos) {
      peticion = peticion.attach('fotos', contenido, nombre);
    }
    return peticion;
  };

  it('acepta hasta tres PNG y los lista en orden', async () => {
    const res = await enviar([
      [crearPng(), 'a.png'],
      [crearPng(80), 'b.png'],
    ]);
    expect(res.status, 'Dos PNG deberían aceptarse (201). Usa FilesInterceptor(\'fotos\', 3) y @UploadedFiles().').toBe(201);
    expect(res.body, 'Debería devolver { cantidad: 2, nombres: [\'a.png\', \'b.png\'] }.').toEqual({ cantidad: 2, nombres: ['a.png', 'b.png'] });
  });

  it('acepta exactamente tres', async () => {
    const res = await enviar([[crearPng(), '1.png'], [crearPng(), '2.png'], [crearPng(), '3.png']]);
    expect(res.status).toBe(201);
    expect(res.body.cantidad).toBe(3);
  });

  it('rechaza un cuarto archivo', async () => {
    const res = await enviar([[crearPng(), '1.png'], [crearPng(), '2.png'], [crearPng(), '3.png'], [crearPng(), '4.png']]);
    expect(res.status, 'El segundo argumento de FilesInterceptor es el máximo de archivos: un cuarto debería dar 400.').toBe(400);
  });

  it('rechaza un archivo que no es PNG', async () => {
    const res = await enviar([[crearPng(), 'a.png'], [Buffer.from('texto'), 'b.png']]);
    expect(res.status, 'Si uno de los archivos no es PNG, la petición entera debería dar 400. Valida el arreglo con ParseFilePipe.').toBe(400);
  });
});
