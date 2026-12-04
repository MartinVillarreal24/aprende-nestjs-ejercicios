import { PasswordHasher } from '@nestjs/authentication';
import { createClient } from '@libsql/client';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';

// The secret is read when the learner's auth module file is imported, so it is
// set before the dynamic imports below. The migrations folder is './drizzle',
// relative to the project, so the tests run from inside it.
process.env.JWT_SECRET = 'a-secret-of-at-least-32-bytes-for-tests!!';
const projectFolder = join(dirname(fileURLToPath(import.meta.url)), 'proyecto');
const originalCwd = process.cwd();

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

describe('proyecto-reservas: API de reservas', () => {
  let app: INestApplication;
  let folder: string;
  let databaseUrl: string;
  let server: ReturnType<INestApplication['getHttpServer']>;
  let counter = 0;

  beforeAll(() => {
    process.chdir(projectFolder);
  });

  afterAll(() => {
    process.chdir(originalCwd);
  });

  beforeEach(async () => {
    counter = 0;
    folder = mkdtempSync(join(tmpdir(), 'proyecto-reservas-'));
    databaseUrl = `file:${join(folder, 'test.db')}`;
    process.env.DATABASE_URL = databaseUrl;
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

  // Registers a person and returns the Authorization header value.
  async function login(role: 'customer' | 'staff' = 'customer') {
    const email = `persona${++counter}@ejemplo.com`;
    const password = 'una-clave-larga';
    const signUp = await request(server).post('/auth/sign-up').send({ email, password });
    expect(signUp.status, `El registro de ${email} debería responder 201.`).toBe(201);
    if (role === 'staff') {
      // There is no route to become staff: promote the user in the database, as an admin would.
      const client = createClient({ url: databaseUrl });
      await client.execute({ sql: 'UPDATE users SET role = ? WHERE email = ?', args: ['staff', email] });
      client.close();
    }
    const token = await request(server).post('/auth/token').send({ email, password });
    expect(token.status, `El inicio de sesión de ${email} debería responder 200.`).toBe(200);
    return `Bearer ${token.body.accessToken}`;
  }

  const madrid = { name: 'Sala Madrid', timeZone: 'Europe/Madrid', opensAtMinute: 540, closesAtMinute: 1080, slotMinutes: 60 };
  // Open all day in UTC: every hour on the hour is a slot, which makes "in 25 hours" easy to build.
  const allDay = { name: 'Pista UTC', timeZone: 'UTC', opensAtMinute: 0, closesAtMinute: 1440, slotMinutes: 60 };

  async function createResource(body: object = madrid) {
    const staff = await login('staff');
    const res = await request(server).post('/resources').set('Authorization', staff).send(body);
    expect(res.status, 'El personal debería poder crear un recurso (201).').toBe(201);
    return res.body.id as number;
  }

  const book = (auth: string, resourceId: number, startsAt: string) =>
    request(server).post('/bookings').set('Authorization', auth).send({ resourceId, startsAt });

  // The next whole UTC hour after now, plus the given hours.
  const hourFromNow = (hours: number) => (Math.floor(Date.now() / HOUR) + 1 + hours) * HOUR;

  // The ISO date (YYYY-MM-DD) ten days from now.
  const dateInTenDays = () => new Date(Date.now() + 10 * DAY).toISOString().slice(0, 10);

  it('solo el personal crea recursos; todo el mundo los ve', async () => {
    const customer = await login();
    const forbidden = await request(server).post('/resources').set('Authorization', customer).send(madrid);
    expect(forbidden.status, 'Una clienta no puede crear recursos: 403.').toBe(403);
    const anonymous = await request(server).post('/resources').send(madrid);
    expect(anonymous.status, 'Sin sesión, crear un recurso es 401.').toBe(401);

    const id = await createResource();
    const list = await request(server).get('/resources');
    expect(list.status, 'GET /resources es público.').toBe(200);
    expect(list.body.map((r: { id: number }) => r.id)).toEqual([id]);
    const one = await request(server).get(`/resources/${id}`);
    expect(one.status).toBe(200);
    expect(one.body, 'El recurso debe conservar su nombre y su zona.').toMatchObject({ name: 'Sala Madrid', timeZone: 'Europe/Madrid' });
    expect((await request(server).get('/resources/9999')).status, 'Un recurso que no existe es 404.').toBe(404);
  });

  it('rechaza un huso fijo como "+01:00" y pide un nombre IANA', async () => {
    const staff = await login('staff');
    const res = await request(server)
      .post('/resources')
      .set('Authorization', staff)
      .send({ ...madrid, timeZone: '+01:00' });
    expect(res.status, 'Un desfase fijo no sabe nada del horario de verano: 400.').toBe(400);
    expect(JSON.stringify(res.body), 'El mensaje debería mencionar el huso.').toContain('timeZone');
    const bad = await request(server)
      .post('/resources')
      .set('Authorization', staff)
      .send({ ...madrid, opensAtMinute: 1080, closesAtMinute: 540 });
    expect(bad.status, 'Un recurso que cierra antes de abrir es 400.').toBe(400);
  });

  it('la disponibilidad convierte el horario local a UTC, con y sin horario de verano', async () => {
    const id = await createResource();
    const winter = await request(server).get(`/resources/${id}/availability?date=2026-12-10`);
    expect(winter.status).toBe(200);
    const slots = winter.body.slots as { startsAt: string }[];
    expect(slots, 'De 09:00 a 18:00 con turnos de una hora hay 9 turnos.').toHaveLength(9);
    expect(slots[0].startsAt, 'En diciembre Madrid va una hora por delante: 09:00 son las 08:00 UTC.').toBe('2026-12-10T08:00:00.000Z');
    expect(slots[8].startsAt, 'El último turno empieza a las 17:00 locales: 16:00 UTC.').toBe('2026-12-10T16:00:00.000Z');

    const summer = await request(server).get(`/resources/${id}/availability?date=2026-07-10`);
    expect(summer.body.slots[0].startsAt, 'En julio Madrid va dos horas por delante: 09:00 son las 07:00 UTC.').toBe('2026-07-10T07:00:00.000Z');

    const invalid = await request(server).get(`/resources/${id}/availability?date=pronto`);
    expect(invalid.status, 'Una fecha que no es YYYY-MM-DD es 400.').toBe(400);
  });

  it('reservar un turno lo marca como ocupado y no impide el siguiente', async () => {
    const id = await createResource();
    const ana = await login();
    const date = dateInTenDays();
    const before = await request(server).get(`/resources/${id}/availability?date=${date}`);
    expect(before.body.slots.every((s: { available: boolean }) => s.available), 'Antes de reservar, todos los turnos futuros están libres.').toBe(true);
    const [first, second] = before.body.slots as { startsAt: string; endsAt: string }[];

    const res = await book(ana, id, first.startsAt);
    expect(res.status, 'Reservar un turno libre es 201.').toBe(201);
    expect(res.body, 'La reserva devuelve los instantes en UTC y el estado.').toMatchObject({
      resourceId: id,
      startsAt: first.startsAt,
      endsAt: first.endsAt,
      status: 'confirmed',
    });

    const next = await book(ana, id, second.startsAt);
    expect(next.status, 'El turno siguiente empieza donde acaba el anterior: no chocan.').toBe(201);

    const after = await request(server).get(`/resources/${id}/availability?date=${date}`);
    const available = after.body.slots.map((s: { available: boolean }) => s.available);
    expect(available.slice(0, 3), 'Los dos turnos reservados aparecen ocupados y el tercero libre.').toEqual([false, false, true]);
  });

  it('el mismo turno en otro huso sigue siendo el mismo turno: 409', async () => {
    const id = await createResource();
    const ana = await login();
    const luis = await login();
    const date = dateInTenDays();
    const slots = (await request(server).get(`/resources/${id}/availability?date=${date}`)).body.slots as { startsAt: string }[];
    const instant = Date.parse(slots[2].startsAt);

    expect((await book(ana, id, slots[2].startsAt)).status).toBe(201);
    const sameInstant = new Date(instant + 5 * HOUR).toISOString().replace('Z', '+05:00');
    const res = await book(luis, id, sameInstant);
    expect(res.status, `${sameInstant} es el mismo instante que ${slots[2].startsAt}: debe responder 409.`).toBe(409);
    expect(JSON.stringify(res.body)).toContain('Ese turno ya está reservado');
  });

  it('rechaza horas que no son un turno, ya pasadas o ambiguas, y recursos que no existen', async () => {
    const id = await createResource();
    const ana = await login();
    const slots = (await request(server).get(`/resources/${id}/availability?date=${dateInTenDays()}`)).body.slots as { startsAt: string }[];
    const first = Date.parse(slots[0].startsAt);
    const last = Date.parse(slots[8].startsAt);

    const halfPast = await book(ana, id, new Date(first + HOUR / 2).toISOString());
    expect(halfPast.status, 'A y media no empieza ningún turno: 400.').toBe(400);
    const early = await book(ana, id, new Date(first - HOUR).toISOString());
    expect(early.status, 'Una hora antes de abrir no es un turno: 400.').toBe(400);
    const late = await book(ana, id, new Date(last + HOUR).toISOString());
    expect(late.status, 'Después de cerrar no hay turnos: 400.').toBe(400);
    const past = await book(ana, id, '2020-01-10T10:00:00+01:00');
    expect(past.status, 'Una hora pasada es 400.').toBe(400);
    const ambiguous = await book(ana, id, '2030-12-10T10:00:00');
    expect(ambiguous.status, 'Una hora sin desfase es ambigua: 400.').toBe(400);
    const missing = await book(ana, 9999, slots[0].startsAt);
    expect(missing.status, 'Reservar un recurso que no existe es 404.').toBe(404);
    const anonymous = await request(server).post('/bookings').send({ resourceId: id, startsAt: slots[0].startsAt });
    expect(anonymous.status, 'Reservar sin sesión es 401.').toBe(401);
  });

  it('con varias personas reservando a la vez, solo una se queda el turno', async () => {
    const id = await createResource();
    const people: string[] = [];
    for (let i = 0; i < 6; i++) people.push(await login());
    const slots = (await request(server).get(`/resources/${id}/availability?date=${dateInTenDays()}`)).body.slots as { startsAt: string }[];

    const results = await Promise.all(people.map((auth) => book(auth, id, slots[4].startsAt)));
    const statuses = results.map((r) => r.status).sort();
    expect(statuses, 'Exactamente una reserva debe ser 201 y las demás 409.').toEqual([201, 409, 409, 409, 409, 409]);
  });

  it('cada persona ve solo sus reservas', async () => {
    const id = await createResource(allDay);
    const ana = await login();
    const luis = await login();
    const mine = await book(ana, id, new Date(hourFromNow(30)).toISOString());
    expect(mine.status).toBe(201);
    await book(luis, id, new Date(hourFromNow(31)).toISOString());

    const list = await request(server).get('/bookings').set('Authorization', ana);
    expect(list.status).toBe(200);
    expect(list.body.map((b: { id: number }) => b.id), 'Ana solo debería ver su propia reserva.').toEqual([mine.body.id]);
    const one = await request(server).get(`/bookings/${mine.body.id}`).set('Authorization', ana);
    expect(one.status).toBe(200);
    const foreign = await request(server).get(`/bookings/${mine.body.id}`).set('Authorization', luis);
    expect(foreign.status, 'La reserva de otra persona se ve como si no existiera: 404.').toBe(404);
    expect((await request(server).get('/bookings')).status, 'Sin sesión, /bookings es 401.').toBe(401);
  });

  it('cancelar con más de 24 horas libera el turno', async () => {
    const id = await createResource(allDay);
    const ana = await login();
    const luis = await login();
    const startsAt = new Date(hourFromNow(24)).toISOString();
    const booking = await book(ana, id, startsAt);
    expect(booking.status).toBe(201);

    const other = await request(server).post(`/bookings/${booking.body.id}/cancel`).set('Authorization', luis);
    expect(other.status, 'Cancelar la reserva de otra persona es 404.').toBe(404);
    const missing = await request(server).post('/bookings/9999/cancel').set('Authorization', ana);
    expect(missing.status, 'Cancelar una reserva que no existe es 404.').toBe(404);

    const cancelled = await request(server).post(`/bookings/${booking.body.id}/cancel`).set('Authorization', ana);
    expect(cancelled.status, 'Un turno a más de 24 horas se puede cancelar: 200.').toBe(200);
    expect(cancelled.body.status).toBe('cancelled');

    const again = await request(server).post(`/bookings/${booking.body.id}/cancel`).set('Authorization', ana);
    expect(again.status, 'Cancelar dos veces es 409.').toBe(409);

    const rebooked = await book(luis, id, startsAt);
    expect(rebooked.status, 'Una reserva cancelada libera el turno: otra persona puede reservarlo.').toBe(201);
  });

  it('no se puede cancelar con menos de 24 horas de margen', async () => {
    const id = await createResource(allDay);
    const ana = await login();
    const booking = await book(ana, id, new Date(hourFromNow(2)).toISOString());
    expect(booking.status).toBe(201);

    const res = await request(server).post(`/bookings/${booking.body.id}/cancel`).set('Authorization', ana);
    expect(res.status, 'Faltan menos de 24 horas: 409.').toBe(409);
    expect(JSON.stringify(res.body)).toContain('No se puede cancelar');
    const still = await request(server).get(`/bookings/${booking.body.id}`).set('Authorization', ana);
    expect(still.body.status, 'La reserva debe seguir confirmada.').toBe('confirmed');
  });
});
