import { NestFactory } from '@nestjs/core';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ArchivosModule } from './archivos.js';
import { crearPng } from './png.js';

describe('descarga-de-archivos: GET /archivos/:id/contenido', () => {
  let app: INestApplication;
  let id: string;
  const contenido = crearPng(300);

  beforeAll(async () => {
    app = await NestFactory.create(ArchivosModule, { logger: false });
    await app.init();
    const res = await request(app.getHttpServer())
      .post('/archivos')
      .set('x-user', 'ana')
      .attach('archivo', contenido, 'informe-ñandú.png');
    id = res.body.id;
  });

  afterAll(async () => {
    await app.close();
  });

  it('entrega los bytes guardados con sus cabeceras', async () => {
    const res = await request(app.getHttpServer())
      .get(`/archivos/${id}/contenido`)
      .set('x-user', 'ana')
      .buffer(true)
      .parse((r, cb) => {
        const trozos: Buffer[] = [];
        r.on('data', (t: Buffer) => trozos.push(t));
        r.on('end', () => cb(null, Buffer.concat(trozos)));
      });

    expect(res.status, 'Debería responder 200 con el archivo. Devuelve un StreamableFile.').toBe(200);
    expect(res.headers['content-type'], 'Content-Type debería ser el tipo guardado (image/png).').toBe('image/png');
    expect(res.headers['content-length'], 'Content-Length debería ser el tamaño del archivo (300).').toBe('300');
    expect(res.headers['content-disposition'], 'El nombre puede llevar tildes: usa filename*=UTF-8\'\'<encodeURIComponent(nombre)>.').toBe(
      `attachment; filename*=UTF-8''${encodeURIComponent('informe-ñandú.png')}`,
    );
    expect(res.headers['x-content-type-options'], 'Añade X-Content-Type-Options: nosniff para que el navegador no adivine el tipo.').toBe('nosniff');
    expect(Buffer.compare(res.body as Buffer, contenido), 'Los bytes descargados deberían ser idénticos a los subidos.').toBe(0);
  });

  it('otro usuario recibe 404', async () => {
    const res = await request(app.getHttpServer()).get(`/archivos/${id}/contenido`).set('x-user', 'luis');
    expect(res.status, 'Un archivo ajeno no se revela: debería responder 404.').toBe(404);
  });

  it('un archivo inexistente da 404', async () => {
    const res = await request(app.getHttpServer()).get('/archivos/no-existe/contenido').set('x-user', 'ana');
    expect(res.status).toBe(404);
  });
});
