import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('cookie-de-sesion', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const cookieOf = async (path: string) => {
    const res = await request(app.getHttpServer()).post(path);
    const header = res.headers['set-cookie'];
    return (Array.isArray(header) ? header[0] : header) ?? '';
  };

  it('guarda la sesión en una cookie protegida', async () => {
    const cookie = await cookieOf('/login');

    expect(cookie, 'La cookie se llama "sid".').toMatch(/^sid=abc123/);
    expect(cookie, 'Añade httpOnly: el JavaScript de la página no debe poder leerla.').toContain('HttpOnly');
    expect(cookie, 'Añade secure: solo debe viajar por HTTPS.').toContain('Secure');
    expect(cookie, "Añade sameSite: 'lax'.").toContain('SameSite=Lax');
    expect(cookie, 'Debe valer para todo el sitio (Path=/).').toContain('Path=/');
  });

  it('dura una hora', async () => {
    const cookie = await cookieOf('/login');

    expect(cookie, 'Express recibe maxAge en milisegundos: una hora son 3600000 y la cookie lleva Max-Age=3600.').toContain('Max-Age=3600');
  });

  it('al cerrar sesión borra la cookie con las mismas opciones', async () => {
    const cookie = await cookieOf('/logout');

    expect(cookie, 'logout debería borrar la cookie "sid" con clearCookie.').toMatch(/^sid=;/);
    expect(cookie, 'Usa las mismas opciones (path, secure, sameSite...) que al crearla o el navegador no la borra.').toContain('Secure');
    expect(cookie, 'Una cookie borrada ya está caducada.').toContain('Expires=Thu, 01 Jan 1970');
  });
});
