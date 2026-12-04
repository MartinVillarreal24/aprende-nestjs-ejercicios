import { PasswordHasher } from '@nestjs/authentication';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';

// The secret is read when the learner's auth module file is imported, so it is
// set before the dynamic import below. The migrations folder is './drizzle',
// relative to the project, so the tests run from inside it.
process.env.JWT_SECRET = 'a-secret-of-at-least-32-bytes-for-tests!!';
const projectFolder = join(dirname(fileURLToPath(import.meta.url)), 'proyecto');
const originalCwd = process.cwd();

describe('proyecto-base: API de usuarios', () => {
  let app: INestApplication;
  let folder: string;
  let server: ReturnType<INestApplication['getHttpServer']>;

  beforeAll(() => {
    process.chdir(projectFolder);
  });

  afterAll(() => {
    process.chdir(originalCwd);
  });

  beforeEach(async () => {
    folder = mkdtempSync(join(tmpdir(), 'proyecto-base-'));
    process.env.DATABASE_URL = `file:${join(folder, 'test.db')}`;
    const { AppModule } = await import('./proyecto/src/app.module.js');
    const { configureApp } = await import('./proyecto/src/setup.js');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PasswordHasher)
      .useValue(new PasswordHasher({ logN: 10 }))
      .compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
    server = app.getHttpServer();
  });

  afterEach(async () => {
    await app.close();
    rmSync(folder, { recursive: true, force: true });
  });

  const credentials = { email: 'ana@ejemplo.com', password: 'una-clave-larga' };

  async function signUp(body: object = credentials) {
    return request(server).post('/auth/sign-up').send(body);
  }

  async function signIn(body: object = credentials) {
    return request(server).post('/auth/token').send(body);
  }

  it('POST /auth/sign-up registra al usuario y devuelve id, email y role sin hash', async () => {
    const res = await signUp();
    expect(res.status, 'Debería responder 201 al registrar un usuario nuevo.').toBe(201);
    expect(res.body, 'Debería devolver exactamente { id, email, role: "customer" }, sin passwordHash.').toEqual({
      id: 1,
      email: 'ana@ejemplo.com',
      role: 'customer',
    });
  });

  it('un correo repetido responde 409 con el mensaje en español', async () => {
    await signUp();
    const res = await signUp();
    expect(res.status, 'Registrar el mismo correo dos veces debería responder 409.').toBe(409);
    expect(res.body.message, 'El mensaje debería ser "Ese email ya está registrado".').toBe('Ese email ya está registrado');
  });

  it('el registro rechaza una contraseña de menos de 8 caracteres con 400', async () => {
    const res = await signUp({ email: 'ana@ejemplo.com', password: 'abc' });
    expect(res.status, 'Una contraseña de 3 letras debería responder 400.').toBe(400);
  });

  it('el registro rechaza un correo con formato inválido con 400', async () => {
    const res = await signUp({ email: 'no-es-un-correo', password: 'una-clave-larga' });
    expect(res.status, 'Un correo sin formato de email debería responder 400.').toBe(400);
  });

  it('el registro rechaza claves desconocidas: no se puede enviar "role":"staff"', async () => {
    const res = await signUp({ ...credentials, role: 'staff' });
    expect(res.status, 'El esquema debería ser strictObject y responder 400 ante la clave "role".').toBe(400);
    const login = await signIn();
    expect(login.status, 'Ese registro rechazado no debería haber creado el usuario.').toBe(401);
  });

  it('POST /auth/token devuelve los tokens con 200', async () => {
    await signUp();
    const res = await signIn();
    expect(res.status, 'El inicio de sesión correcto debería responder 200 (no 201).').toBe(200);
    expect(typeof res.body.accessToken, 'Debería devolver accessToken como texto.').toBe('string');
    expect(typeof res.body.refreshToken, 'Debería devolver refreshToken como texto.').toBe('string');
  });

  it('una contraseña incorrecta y un correo desconocido responden lo mismo (401)', async () => {
    await signUp();
    const wrongPassword = await signIn({ email: 'ana@ejemplo.com', password: 'otra-clave-larga' });
    const unknownEmail = await signIn({ email: 'nadie@ejemplo.com', password: 'una-clave-larga' });
    expect(wrongPassword.status, 'Una contraseña incorrecta debería responder 401.').toBe(401);
    expect(unknownEmail.status, 'Un correo desconocido debería responder 401.').toBe(401);
    expect(wrongPassword.body.message, 'El mensaje debería ser "Email o contraseña incorrectos".').toBe('Email o contraseña incorrectos');
    expect(unknownEmail.body.message, 'Ambos casos deberían dar el mismo mensaje, para no revelar qué correos existen.').toBe(wrongPassword.body.message);
  });

  it('GET /me con el token devuelve al usuario sin hash', async () => {
    await signUp();
    const { body } = await signIn();
    const res = await request(server).get('/me').set('Authorization', `Bearer ${body.accessToken}`);
    expect(res.status, 'GET /me con un token válido debería responder 200.').toBe(200);
    expect(res.body, 'Debería devolver { id, email, role } y nunca passwordHash.').toEqual({
      id: 1,
      email: 'ana@ejemplo.com',
      role: 'customer',
    });
  });

  it('GET /me sin token o con un token mal formado responde 401', async () => {
    const missing = await request(server).get('/me');
    expect(missing.status, 'Sin cabecera Authorization debería responder 401.').toBe(401);
    const malformed = await request(server).get('/me').set('Authorization', 'Bearer abc');
    expect(malformed.status, 'Con "Bearer abc" debería responder 401.').toBe(401);
  });

  it('cada prueba usa su propia base de datos: no se arrastran usuarios', async () => {
    const res = await signUp();
    expect(res.status, 'En una base de datos nueva el registro de ana@ejemplo.com debería ser 201, no 409.').toBe(201);
  });
});
