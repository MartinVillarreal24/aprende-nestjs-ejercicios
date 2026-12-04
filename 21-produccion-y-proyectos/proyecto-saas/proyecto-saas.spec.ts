import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { INestApplication } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { InMemoryMailTransport, MailTransport } from '@nestjs/mail';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';

// The secret is read when the learner's auth module is imported, so it must
// exist before that import: the project is loaded with `import()` below.
process.env.JWT_SECRET = 'a-secret-of-at-least-32-bytes-for-tests!!';

const projectFolder = join(import.meta.dirname, 'proyecto');
const originalCwd = process.cwd();

let app: INestApplication;
let mailbox: InMemoryMailTransport;
let folder: string;

beforeAll(() => {
  // Migrations are found relative to the folder the program runs from.
  process.chdir(projectFolder);
});
afterAll(() => process.chdir(originalCwd));

beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), 'proyecto-saas-'));
  process.env.DATABASE_URL = `file:${join(folder, 'test.db')}`;
  const { AppModule } = await import('./proyecto/src/app.module.js');
  const { configureApp } = await import('./proyecto/src/setup.js');
  mailbox = new InMemoryMailTransport();
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(PasswordHasher)
    .useValue(new PasswordHasher({ logN: 10 }))
    .overrideProvider(MailTransport)
    .useValue(mailbox)
    .compile();
  app = moduleRef.createNestApplication();
  configureApp(app);
  await app.init();
});

afterEach(async () => {
  await app?.close();
  await rm(folder, { recursive: true, force: true });
});

const http = () => request(app.getHttpServer());

async function signUp(email: string) {
  const created = await http().post('/auth/sign-up').send({ email, password: 'una-clave-larga' });
  expect(created.status, `POST /auth/sign-up para ${email} debería responder 201.`).toBe(201);
  const login = await http().post('/auth/token').send({ email, password: 'una-clave-larga' });
  expect(login.status, `POST /auth/token para ${email} debería responder 200.`).toBe(200);
  return { id: created.body.id as number, auth: `Bearer ${login.body.accessToken as string}` };
}

async function createOrg(auth: string, name: string) {
  const res = await http().post('/orgs').set('Authorization', auth).send({ name });
  expect(res.status, 'POST /orgs debería responder 201 con la organización creada.').toBe(201);
  return res.body.id as number;
}

async function invite(owner: string, orgId: number, email: string, role: 'admin' | 'member') {
  const res = await http().post(`/orgs/${orgId}/invitations`).set('Authorization', owner).send({ email, role });
  expect(res.status, 'POST /orgs/:orgId/invitations debería responder 202.').toBe(202);
  const mail = mailbox.find({ to: email });
  expect(mail, `Debería haberse enviado un correo a ${email} con @nestjs/mail (cuerpo de texto con "Token: <token>").`).toBeDefined();
  const token = /Token:\s*([\w-]+)/.exec(mail?.text ?? '')?.[1];
  expect(token, 'El texto del correo debería contener "Token: " seguido del token.').toBeTruthy();
  return token as string;
}

const accept = (auth: string, token: string) => http().post('/invitations/accept').set('Authorization', auth).send({ token });

describe('proyecto-saas', () => {
  it('quien crea una organización es su propietario y la ve en su lista', async () => {
    const ana = await signUp('ana@ejemplo.com');
    const orgId = await createOrg(ana.auth, 'Acme');
    const list = await http().get('/orgs').set('Authorization', ana.auth);
    expect(list.status).toBe(200);
    expect(list.body, 'GET /orgs debería listar mis organizaciones con { id, name, role }.').toEqual([{ id: orgId, name: 'Acme', role: 'owner' }]);
    const members = await http().get(`/orgs/${orgId}/members`).set('Authorization', ana.auth);
    expect(members.body.map((m: { email: string; role: string }) => [m.email, m.role])).toEqual([['ana@ejemplo.com', 'owner']]);
    const anonymous = await http().post('/orgs').send({ name: 'Sin sesión' });
    expect(anonymous.status, 'Sin sesión, POST /orgs debería responder 401.').toBe(401);
  });

  it('un no miembro recibe el mismo 404 que ante una organización inexistente', async () => {
    const ana = await signUp('ana@ejemplo.com');
    const eva = await signUp('eva@ejemplo.com');
    const orgId = await createOrg(ana.auth, 'Acme');
    const ajena = await http().get(`/orgs/${orgId}/projects`).set('Authorization', eva.auth);
    const inexistente = await http().get('/orgs/999/projects').set('Authorization', eva.auth);
    expect(ajena.status, 'Un no miembro debería recibir 404, no 403: un 403 confirmaría que la organización existe.').toBe(404);
    expect(inexistente.status).toBe(404);
    expect(ajena.body, 'Los dos 404 deberían tener exactamente el mismo cuerpo.').toEqual(inexistente.body);
    const notNumber = await http().get('/orgs/abc/projects').set('Authorization', eva.auth);
    expect(notNumber.status, 'Un orgId que no es un número también debería ser un error del cliente (4xx), no un 500.').toBeLessThan(500);
  });

  it('los proyectos de una organización no se ven desde otra', async () => {
    const ana = await signUp('ana@ejemplo.com');
    const zoe = await signUp('zoe@ejemplo.com');
    const orgAna = await createOrg(ana.auth, 'Acme');
    const orgZoe = await createOrg(zoe.auth, 'Zeta');
    await http().post(`/orgs/${orgAna}/projects`).set('Authorization', ana.auth).send({ name: 'Web' });
    const secret = await http().post(`/orgs/${orgZoe}/projects`).set('Authorization', zoe.auth).send({ name: 'Secreto' });
    expect(secret.status, 'POST /orgs/:orgId/projects debería responder 201.').toBe(201);

    const list = await http().get(`/orgs/${orgAna}/projects`).set('Authorization', ana.auth);
    expect(list.body.map((p: { name: string }) => p.name), 'La lista solo debería traer los proyectos de la organización.').toEqual(['Web']);
    const cross = await http().get(`/orgs/${orgAna}/projects/${secret.body.id}`).set('Authorization', ana.auth);
    expect(cross.status, 'Un proyecto de otra organización, pedido a través de la mía, debería ser 404.').toBe(404);
    const own = await http().get(`/orgs/${orgZoe}/projects/${secret.body.id}`).set('Authorization', zoe.auth);
    expect(own.status).toBe(200);
    expect(own.body.name).toBe('Secreto');
  });

  it('solo un administrador borra proyectos, y un miembro corriente recibe 403', async () => {
    const ana = await signUp('ana@ejemplo.com');
    const bea = await signUp('bea@ejemplo.com');
    const orgId = await createOrg(ana.auth, 'Acme');
    await accept(bea.auth, await invite(ana.auth, orgId, 'bea@ejemplo.com', 'member'));
    const project = await http().post(`/orgs/${orgId}/projects`).set('Authorization', ana.auth).send({ name: 'Web' });

    const denied = await http().delete(`/orgs/${orgId}/projects/${project.body.id}`).set('Authorization', bea.auth);
    expect(denied.status, 'Un member no puede borrar: debería recibir 403.').toBe(403);
    expect(denied.body.message).toBe('Tu rol no permite esto');
    const still = await http().get(`/orgs/${orgId}/projects/${project.body.id}`).set('Authorization', bea.auth);
    expect(still.status, 'El proyecto debería seguir ahí, y un member sí puede leerlo.').toBe(200);

    const deleted = await http().delete(`/orgs/${orgId}/projects/${project.body.id}`).set('Authorization', ana.auth);
    expect([200, 204], 'Un owner debería poder borrar el proyecto.').toContain(deleted.status);
    const gone = await http().get(`/orgs/${orgId}/projects/${project.body.id}`).set('Authorization', ana.auth);
    expect(gone.status).toBe(404);
  });

  it('una invitación crea la pertenencia con el rol invitado y el token no sirve dos veces', async () => {
    const ana = await signUp('ana@ejemplo.com');
    const bea = await signUp('bea@ejemplo.com');
    const orgId = await createOrg(ana.auth, 'Acme');
    const token = await invite(ana.auth, orgId, 'bea@ejemplo.com', 'member');

    const accepted = await accept(bea.auth, token);
    expect(accepted.status, 'Aceptar una invitación válida debería responder 200.').toBe(200);
    expect(accepted.body).toEqual({ orgId, role: 'member' });
    const members = await http().get(`/orgs/${orgId}/members`).set('Authorization', bea.auth);
    expect(members.body.map((m: { email: string; role: string }) => [m.email, m.role])).toEqual([
      ['ana@ejemplo.com', 'owner'],
      ['bea@ejemplo.com', 'member'],
    ]);
    const again = await accept(bea.auth, token);
    expect(again.status, 'El token ya se gastó: debería ser 404.').toBe(404);
    const unknown = await accept(bea.auth, 'no-es-un-token');
    expect(unknown.status).toBe(404);
  });

  it('el intento de otra persona no gasta la invitación', async () => {
    const ana = await signUp('ana@ejemplo.com');
    const bea = await signUp('bea@ejemplo.com');
    const eva = await signUp('eva@ejemplo.com');
    const orgId = await createOrg(ana.auth, 'Acme');
    const token = await invite(ana.auth, orgId, 'bea@ejemplo.com', 'admin');

    const stolen = await accept(eva.auth, token);
    expect(stolen.status, 'Eva no es la invitada: debería recibir 404.').toBe(404);
    const rightful = await accept(bea.auth, token);
    expect(rightful.status, 'El intento de Eva no debería haber gastado el token de Bea.').toBe(200);
    expect(rightful.body.role).toBe('admin');
  });

  it('de dos aceptaciones simultáneas del mismo token, solo una gana', async () => {
    const ana = await signUp('ana@ejemplo.com');
    const bea = await signUp('bea@ejemplo.com');
    const orgId = await createOrg(ana.auth, 'Acme');
    const token = await invite(ana.auth, orgId, 'bea@ejemplo.com', 'member');

    const results = await Promise.all([accept(bea.auth, token), accept(bea.auth, token)]);
    expect(results.map((r) => r.status).sort(), 'Una petición debería responder 200 y la otra 404.').toEqual([200, 404]);
  });

  it('el único propietario no puede dejar de serlo, aunque otra organización tenga dueños', async () => {
    const ana = await signUp('ana@ejemplo.com');
    const zoe = await signUp('zoe@ejemplo.com');
    const orgId = await createOrg(ana.auth, 'Acme');
    await createOrg(zoe.auth, 'Zeta');

    const res = await http().patch(`/orgs/${orgId}/members/${ana.id}`).set('Authorization', ana.auth).send({ role: 'member' });
    expect(res.status, 'El único dueño que se baja a sí mismo debería recibir 409 (los dueños de otra organización no cuentan).').toBe(409);
    expect(res.body.message).toBe('La organización necesita al menos un propietario');
    const members = await http().get(`/orgs/${orgId}/members`).set('Authorization', ana.auth);
    expect(members.body[0].role, 'Ana debería seguir siendo owner.').toBe('owner');
  });

  it('con otro propietario, un dueño sí puede cambiar de rol; un no miembro da 404 y un admin 403', async () => {
    const ana = await signUp('ana@ejemplo.com');
    const bea = await signUp('bea@ejemplo.com');
    const cai = await signUp('cai@ejemplo.com');
    const orgId = await createOrg(ana.auth, 'Acme');
    await accept(bea.auth, await invite(ana.auth, orgId, 'bea@ejemplo.com', 'admin'));

    const promoted = await http().patch(`/orgs/${orgId}/members/${bea.id}`).set('Authorization', ana.auth).send({ role: 'owner' });
    expect(promoted.status, 'Un owner debería poder cambiar el rol de un miembro.').toBe(200);
    expect(promoted.body.role).toBe('owner');
    const demoted = await http().patch(`/orgs/${orgId}/members/${ana.id}`).set('Authorization', ana.auth).send({ role: 'member' });
    expect(demoted.status, 'Con otro propietario, Ana puede dejar de serlo.').toBe(200);

    const notMember = await http().patch(`/orgs/${orgId}/members/${cai.id}`).set('Authorization', bea.auth).send({ role: 'member' });
    expect(notMember.status, 'Cambiar el rol de quien no es miembro debería ser 404.').toBe(404);
    const forbidden = await http().patch(`/orgs/${orgId}/members/${bea.id}`).set('Authorization', ana.auth).send({ role: 'member' });
    expect(forbidden.status, 'Ana ya no es owner: no puede cambiar roles.').toBe(403);
  });

  it('el registro de auditoría cuenta lo ocurrido y solo lo lee un administrador', async () => {
    const ana = await signUp('ana@ejemplo.com');
    const bea = await signUp('bea@ejemplo.com');
    const orgId = await createOrg(ana.auth, 'Acme');
    await accept(bea.auth, await invite(ana.auth, orgId, 'bea@ejemplo.com', 'member'));
    const project = await http().post(`/orgs/${orgId}/projects`).set('Authorization', ana.auth).send({ name: 'Web' });
    await http().delete(`/orgs/${orgId}/projects/${project.body.id}`).set('Authorization', ana.auth);

    const audit = await http().get(`/orgs/${orgId}/audit`).set('Authorization', ana.auth);
    expect(audit.status).toBe(200);
    expect(
      audit.body.map((e: { action: string }) => e.action),
      'El registro debería tener, en orden, lo que ocurrió.',
    ).toEqual(['org.created', 'invitation.sent', 'invitation.accepted', 'project.deleted']);
    const denied = await http().get(`/orgs/${orgId}/audit`).set('Authorization', bea.auth);
    expect(denied.status, 'Un member no debería poder leer la auditoría.').toBe(403);
  });
});
