import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PasswordHasher } from '@nestjs/authentication';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi, afterAll, beforeAll } from 'vitest';

// The secret is read when the app's files are imported, so it is set first.
vi.hoisted(() => {
  process.env.JWT_SECRET = 'a-secret-of-at-least-32-bytes-for-tests!!';
});

import { AppModule } from './proyecto/src/app.module.js';
import { configureApp } from './proyecto/src/setup.js';

// The migrations folder is './drizzle', relative to the project, as in the
// lesson, so the tests run from inside the generated project.
const projectFolder = join(dirname(fileURLToPath(import.meta.url)), 'proyecto');
const originalCwd = process.cwd();

beforeAll(() => {
  process.chdir(projectFolder);
});

afterAll(() => {
  process.chdir(originalCwd);
});

let app: INestApplication;
let folder: string;

beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), 'tareas-'));
  process.env.DATABASE_URL = `file:${join(folder, 'test.db')}`;
  const ref = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(PasswordHasher)
    .useValue(new PasswordHasher({ logN: 10 }))
    .compile();
  app = ref.createNestApplication();
  configureApp(app);
  await app.init();
});

afterEach(async () => {
  await app?.close();
  await rm(folder, { recursive: true, force: true });
});

const http = () => request(app.getHttpServer());

// Signs up and logs in; returns the token and the id of the new user.
async function login(email: string) {
  const signUp = await http().post('/auth/sign-up').send({ email, password: 'una-clave-larga' });
  expect(signUp.status, `POST /auth/sign-up con ${email} debería responder 201`).toBe(201);
  const token = await http().post('/auth/token').send({ email, password: 'una-clave-larga' });
  expect(token.status, `POST /auth/token con ${email} debería responder 200`).toBe(200);
  return { id: signUp.body.id as number, auth: `Bearer ${token.body.accessToken}` };
}

async function createProject(auth: string, name = 'Lanzamiento') {
  const res = await http().post('/projects').set('Authorization', auth).send({ name });
  expect(res.status, 'POST /projects debería responder 201').toBe(201);
  return res.body.id as number;
}

async function addMember(auth: string, projectId: number, email: string) {
  const res = await http().post(`/projects/${projectId}/members`).set('Authorization', auth).send({ email });
  expect(res.status, `añadir a ${email} como miembro debería responder 201`).toBe(201);
}

async function createTask(auth: string, projectId: number, body: object) {
  const res = await http().post(`/projects/${projectId}/tasks`).set('Authorization', auth).send(body);
  expect(res.status, `POST /projects/${projectId}/tasks debería responder 201`).toBe(201);
  return res.body as { id: number; status: string; assigneeId: number | null; title: string };
}

describe('proyecto de gestión de tareas', () => {
  it('registra, inicia sesión y exige sesión en las rutas del proyecto', async () => {
    const ana = await login('ana@ejemplo.com');
    const me = await http().get('/me').set('Authorization', ana.auth);
    expect(me.status, 'GET /me con sesión').toBe(200);
    expect(me.body.email, 'GET /me devuelve el usuario').toBe('ana@ejemplo.com');
    expect(me.body.passwordHash, 'la respuesta no debe incluir el hash de la contraseña').toBeUndefined();

    const sinSesion = await http().get('/projects');
    expect(sinSesion.status, 'GET /projects sin token debería responder 401').toBe(401);
  });

  it('quien crea un proyecto es su admin y cada persona lista solo los suyos', async () => {
    const ana = await login('ana@ejemplo.com');
    const luis = await login('luis@ejemplo.com');
    const id = await createProject(ana.auth, 'Web nueva');
    await createProject(luis.auth, 'Otro proyecto');

    const mios = await http().get('/projects').set('Authorization', ana.auth);
    expect(mios.status, 'GET /projects').toBe(200);
    expect(mios.body, 'Ana solo ve su proyecto, con su rol de admin').toEqual([{ id, name: 'Web nueva', role: 'admin' }]);
  });

  it('solo un admin añade miembros y quien no es miembro recibe 404', async () => {
    const ana = await login('ana@ejemplo.com');
    const bea = await login('bea@ejemplo.com');
    const projectId = await createProject(ana.auth);

    const ajeno = await http().get(`/projects/${projectId}/tasks`).set('Authorization', bea.auth);
    expect(ajeno.status, 'quien no es miembro no debe saber que el proyecto existe (404)').toBe(404);

    await addMember(ana.auth, projectId, 'bea@ejemplo.com');
    const propio = await http().get(`/projects/${projectId}/tasks`).set('Authorization', bea.auth);
    expect(propio.status, 'una vez añadida, Bea ve las tareas del proyecto').toBe(200);

    const intento = await http()
      .post(`/projects/${projectId}/members`)
      .set('Authorization', bea.auth)
      .send({ email: 'ana@ejemplo.com' });
    expect(intento.status, 'un miembro que no es admin no puede añadir gente (403)').toBe(403);

    const repetido = await http()
      .post(`/projects/${projectId}/members`)
      .set('Authorization', ana.auth)
      .send({ email: 'bea@ejemplo.com' });
    expect(repetido.status, 'añadir dos veces a la misma persona debería responder 409').toBe(409);
  });

  it('crea tareas en estado todo y rechaza asignar a quien no es miembro del proyecto', async () => {
    const ana = await login('ana@ejemplo.com');
    const luis = await login('luis@ejemplo.com');
    const projectId = await createProject(ana.auth);

    const tarea = await createTask(ana.auth, projectId, { title: 'Diseñar el logo' });
    expect(tarea.status, 'una tarea nueva empieza en todo').toBe('todo');
    expect(tarea.assigneeId, 'sin asignar por defecto').toBeNull();

    const ajena = await http()
      .post(`/projects/${projectId}/tasks`)
      .set('Authorization', ana.auth)
      .send({ title: 'Mal asignada', assigneeId: luis.id });
    expect(ajena.status, 'asignar a quien no es miembro debería responder 400, no 500').toBe(400);
    expect(ajena.body.message, 'el mensaje dice por qué').toBe('La persona asignada no es miembro del proyecto');

    await addMember(ana.auth, projectId, 'luis@ejemplo.com');
    const ok = await createTask(ana.auth, projectId, { title: 'Bien asignada', assigneeId: luis.id });
    expect(ok.assigneeId, 'ahora Luis es miembro y se le puede asignar').toBe(luis.id);
  });

  it('pagina por cursor sin repetir ni perder tareas aunque entre una nueva', async () => {
    const ana = await login('ana@ejemplo.com');
    const projectId = await createProject(ana.auth);
    for (const n of [1, 2, 3, 4, 5, 6]) await createTask(ana.auth, projectId, { title: `t${n}` });

    const primera = await http().get(`/projects/${projectId}/tasks?limit=2`).set('Authorization', ana.auth);
    expect(primera.body.items.map((t: { title: string }) => t.title), 'primera página').toEqual(['t1', 't2']);
    expect(typeof primera.body.nextCursor, 'hay página siguiente: nextCursor es texto').toBe('string');

    await createTask(ana.auth, projectId, { title: 't7' });

    const titles = primera.body.items.map((t: { title: string }) => t.title) as string[];
    let cursor: string | null = primera.body.nextCursor;
    while (cursor) {
      const page = await http()
        .get(`/projects/${projectId}/tasks`)
        .query({ limit: 2, cursor })
        .set('Authorization', ana.auth);
      expect(page.status, 'una página con cursor válido').toBe(200);
      titles.push(...page.body.items.map((t: { title: string }) => t.title));
      cursor = page.body.nextCursor;
    }
    expect(titles, 'cada tarea sale una vez y en orden, también la creada entre páginas').toEqual([
      't1', 't2', 't3', 't4', 't5', 't6', 't7',
    ]);

    const ultima = await http().get(`/projects/${projectId}/tasks?limit=50`).set('Authorization', ana.auth);
    expect(ultima.body.nextCursor, 'en la última página nextCursor es null').toBeNull();

    const roto = await http().get(`/projects/${projectId}/tasks`).query({ cursor: '!!!' }).set('Authorization', ana.auth);
    expect(roto.status, 'un cursor ilegible debería responder 400').toBe(400);
  });

  it('cambia de estado solo si la tarea sigue como el cliente la vio (409 si no)', async () => {
    const ana = await login('ana@ejemplo.com');
    const projectId = await createProject(ana.auth);
    const { id } = await createTask(ana.auth, projectId, { title: 'Escribir la documentación' });

    const mover = (from: string, to: string) =>
      http().post(`/tasks/${id}/status`).set('Authorization', ana.auth).send({ from, to });

    const primero = await mover('todo', 'in_progress');
    expect(primero.status, 'todo -> in_progress con el estado correcto').toBe(200);
    expect(primero.body.status, 'la respuesta trae el estado nuevo').toBe('in_progress');

    const viejo = await mover('todo', 'done');
    expect(viejo.status, 'quien vio un estado antiguo recibe 409').toBe(409);

    const actual = await http().get(`/tasks/${id}`).set('Authorization', ana.auth);
    expect(actual.body.status, 'el 409 no cambió nada').toBe('in_progress');
  });

  it('con dos cambios simultáneos desde el mismo estado solo uno se aplica', async () => {
    const ana = await login('ana@ejemplo.com');
    const projectId = await createProject(ana.auth);
    const { id } = await createTask(ana.auth, projectId, { title: 'Carrera' });

    const respuestas = await Promise.all(
      ['in_progress', 'done'].map((to) =>
        http().post(`/tasks/${id}/status`).set('Authorization', ana.auth).send({ from: 'todo', to }),
      ),
    );
    expect(respuestas.map((r) => r.status).sort(), 'una petición gana (200) y la otra recibe 409').toEqual([200, 409]);
  });

  it('el permiso por registro: admin o persona asignada; otro miembro recibe 403', async () => {
    const ana = await login('ana@ejemplo.com');
    const bea = await login('bea@ejemplo.com');
    const luis = await login('luis@ejemplo.com');
    const projectId = await createProject(ana.auth);
    await addMember(ana.auth, projectId, 'bea@ejemplo.com');
    await addMember(ana.auth, projectId, 'luis@ejemplo.com');
    const { id } = await createTask(ana.auth, projectId, { title: 'De Luis', assigneeId: luis.id });

    const editar = (auth: string, title: string) =>
      http().patch(`/tasks/${id}`).set('Authorization', auth).send({ title });

    expect((await editar(bea.auth, 'x')).status, 'Bea es miembro pero no está asignada: PATCH 403').toBe(403);
    const mover = await http()
      .post(`/tasks/${id}/status`)
      .set('Authorization', bea.auth)
      .send({ from: 'todo', to: 'done' });
    expect(mover.status, 'Bea tampoco puede mover el estado: 403').toBe(403);

    const asignado = await editar(luis.auth, 'Título de Luis');
    expect(asignado.status, 'la persona asignada sí puede editar').toBe(200);
    expect(asignado.body.title, 'el título cambió').toBe('Título de Luis');
    expect((await editar(ana.auth, 'Título de Ana')).status, 'el admin también puede editar').toBe(200);
  });

  it('una tarea de un proyecto ajeno no existe para quien no es miembro', async () => {
    const ana = await login('ana@ejemplo.com');
    const bea = await login('bea@ejemplo.com');
    const projectId = await createProject(ana.auth);
    const { id } = await createTask(ana.auth, projectId, { title: 'Privada' });

    const ver = await http().get(`/tasks/${id}`).set('Authorization', bea.auth);
    expect(ver.status, 'GET /tasks/:id de otro proyecto debería responder 404').toBe(404);
    const mover = await http()
      .post(`/tasks/${id}/status`)
      .set('Authorization', bea.auth)
      .send({ from: 'todo', to: 'done' });
    expect(mover.status, 'mover una tarea ajena debería responder 404').toBe(404);
  });

  it('el flujo de eventos entrega las tareas nuevas del proyecto y da 404 a quien no es miembro', async () => {
    const ana = await login('ana@ejemplo.com');
    const bea = await login('bea@ejemplo.com');
    const projectId = await createProject(ana.auth);
    await app.listen(0);
    const base = (await app.getUrl()).replace('[::1]', 'localhost');

    const ajeno = await fetch(`${base}/projects/${projectId}/events`, { headers: { Authorization: bea.auth } });
    expect(ajeno.status, 'quien no es miembro recibe 404 al abrir el flujo').toBe(404);
    await ajeno.body?.cancel();

    const abort = new AbortController();
    const stream = await fetch(`${base}/projects/${projectId}/events`, {
      headers: { Authorization: ana.auth },
      signal: abort.signal,
    });
    expect(stream.status, 'un miembro abre el flujo').toBe(200);
    expect(stream.headers.get('content-type'), 'es un flujo SSE').toContain('text/event-stream');

    await createTask(ana.auth, projectId, { title: 'en vivo' });
    const reader = stream.body!.getReader();
    let received = '';
    const deadline = Date.now() + 5000;
    while (!received.includes('data:') && Date.now() < deadline) {
      const { value, done } = await reader.read();
      if (done) break;
      received += new TextDecoder().decode(value);
    }
    abort.abort();
    expect(received, 'el evento se llama task.created').toContain('event: task.created');
    expect(received, 'el evento trae la tarea').toContain('"title":"en vivo"');
  });
});
