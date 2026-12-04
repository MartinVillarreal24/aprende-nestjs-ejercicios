import { PasswordHasher } from '@nestjs/authentication';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { signWebhook } from '@nestjs/webhooks/testing';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';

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

// The project reads these two secrets when its modules are imported.
const webhookSecret = `whsec_${Buffer.from('a-webhook-secret-of-32-bytes-for-tests').toString('base64')}`;
process.env.JWT_SECRET = 'a-secret-of-at-least-32-bytes-for-tests!!';
process.env.PAYMENTS_WEBHOOK_SECRET = webhookSecret;

describe('proyecto-pagos: pedidos y webhooks firmados', () => {
  let app: INestApplication;
  let carpeta: string;
  let token: string;

  // Imported after the environment is set, so the modules see the secrets.
  beforeAll(async () => {
    const { AppModule } = await import('./proyecto/src/app.module.js');
    const { configureApp } = await import('./proyecto/src/setup.js');
    Object.assign(globalThis, { __appModule: AppModule, __configureApp: configureApp });
  });

  beforeEach(async () => {
    carpeta = mkdtempSync(join(tmpdir(), 'proyecto-pagos-'));
    process.env.DATABASE_URL = `file:${join(carpeta, 'test.db')}`;
    const { __appModule, __configureApp } = globalThis as unknown as Record<string, any>;
    const moduleRef = await Test.createTestingModule({ imports: [__appModule] })
      // The real hasher takes almost a second per password.
      .overrideProvider(PasswordHasher)
      .useValue(new PasswordHasher({ logN: 10 }))
      .compile();
    app = moduleRef.createNestApplication({ rawBody: true });
    __configureApp(app);
    await app.init();
    token = await registerAndLogin('ana@ejemplo.com');
  });

  afterEach(async () => {
    await app.close();
    rmSync(carpeta, { recursive: true, force: true });
  });

  afterAll(() => {
    delete (globalThis as Record<string, unknown>).__appModule;
    delete (globalThis as Record<string, unknown>).__configureApp;
  });

  const http = () => request(app.getHttpServer());

  async function registerAndLogin(email: string) {
    await http().post('/auth/sign-up').send({ email, password: 'una-clave-larga' });
    const res = await http().post('/auth/token').send({ email, password: 'una-clave-larga' });
    return res.body.accessToken as string;
  }

  const createOrder = async (amountCents = 5000, authToken = token) => {
    const res = await http()
      .post('/orders')
      .set('authorization', `Bearer ${authToken}`)
      .send({ description: 'Curso', amountCents });
    return res;
  };

  const orderStatus = async (id: number, authToken = token) => {
    const res = await http().get(`/orders/${id}`).set('authorization', `Bearer ${authToken}`);
    return res.body.status as string;
  };

  // signWebhook builds a new signature each call: sign once and reuse headers and body.
  const deliver = (id: string, payload: object, timestamp?: Date) => {
    const signed = signWebhook({ scheme: 'standard', secret: webhookSecret, id, payload, timestamp });
    return request(app.getHttpServer()).post('/webhooks/payments').set(signed.headers).send(signed.body);
  };

  const succeeded = (paymentId: string, amountCents = 5000) => ({ type: 'payment.succeeded', paymentId, amountCents });

  it('crea un pedido pendiente con su cobro y la dirección donde pagar', async () => {
    const res = await createOrder();
    expect(res.status, 'POST /orders con sesión debería responder 201.').toBe(201);
    expect(res.body.status, 'Un pedido nuevo empieza en "pending".').toBe('pending');
    expect(res.body.amountCents).toBe(5000);
    expect(res.body.paymentId, 'El pedido debería guardar el paymentId del proveedor.').toMatch(/^pay_/);
    expect(res.body.checkoutUrl, 'La respuesta debería incluir la checkoutUrl del cobro.').toContain(res.body.paymentId);
    expect(await orderStatus(res.body.id)).toBe('pending');
  });

  it('exige sesión, valida el cuerpo y solo deja ver los pedidos propios', async () => {
    expect((await http().post('/orders').send({ description: 'Curso', amountCents: 5000 })).status, 'Sin token debería ser 401.').toBe(401);
    expect((await createOrder(-5)).status, 'Un importe negativo debería ser 400.').toBe(400);
    expect((await createOrder(0)).status, 'Un importe cero debería ser 400.').toBe(400);

    const { body } = await createOrder();
    const other = await registerAndLogin('beto@ejemplo.com');
    const res = await http().get(`/orders/${body.id}`).set('authorization', `Bearer ${other}`);
    expect(res.status, 'Otra persona no debería ver el pedido: 404.').toBe(404);
  });

  it('un aviso firmado con payment.succeeded e importe exacto marca el pedido como pagado', async () => {
    const { body } = await createOrder();
    const res = await deliver('evt_1', succeeded(body.paymentId));
    expect(res.status, 'Un aviso bien firmado debería responder 200.').toBe(200);
    expect(await orderStatus(body.id), 'El pedido debería quedar "paid".').toBe('paid');
  });

  it('un payment.failed marca el pedido como fallido', async () => {
    const { body } = await createOrder();
    const res = await deliver('evt_1', { type: 'payment.failed', paymentId: body.paymentId, amountCents: 5000 });
    expect(res.status).toBe(200);
    expect(await orderStatus(body.id), 'El pedido debería quedar "failed".').toBe('failed');
  });

  it('rechaza con 401 un cuerpo alterado, una firma vieja y un aviso sin firma', async () => {
    const { body } = await createOrder();
    const signed = signWebhook({ scheme: 'standard', secret: webhookSecret, id: 'evt_1', payload: succeeded(body.paymentId) });
    const altered = await http()
      .post('/webhooks/payments')
      .set(signed.headers)
      .send(String(signed.body).replace('5000', '1'));
    expect(altered.status, 'Un cuerpo alterado no coincide con la firma: 401.').toBe(401);

    const old = await deliver('evt_2', succeeded(body.paymentId), new Date(Date.now() - 3_600_000));
    expect(old.status, 'Un aviso firmado hace una hora debería ser 401.').toBe(401);

    const unsigned = await http().post('/webhooks/payments').send(succeeded(body.paymentId));
    expect(unsigned.status, 'Sin cabeceras de firma debería ser 401.').toBe(401);
    expect(await orderStatus(body.id), 'Ningún aviso rechazado debería cambiar el pedido.').toBe('pending');
  });

  it('el mismo identificador de aviso dos veces responde 200 las dos y no cambia nada más', async () => {
    const { body } = await createOrder();
    expect((await deliver('evt_1', succeeded(body.paymentId))).status).toBe(200);
    const again = await deliver('evt_1', succeeded(body.paymentId));
    expect(again.status, 'El repetido también debería responder 200 para que el proveedor deje de reintentar.').toBe(200);
    expect(await orderStatus(body.id)).toBe('paid');
  });

  it('un payment.failed tardío no deshace un pedido ya pagado', async () => {
    const { body } = await createOrder();
    await deliver('evt_1', succeeded(body.paymentId));
    const late = await deliver('evt_2', { type: 'payment.failed', paymentId: body.paymentId, amountCents: 5000 });
    expect(late.status, 'Lo que no procede se ignora con 200, no con un error.').toBe(200);
    expect(await orderStatus(body.id), 'Un pedido pagado no vuelve atrás.').toBe('paid');
  });

  it('un importe distinto del pedido no lo marca como pagado', async () => {
    const { body } = await createOrder();
    const res = await deliver('evt_1', succeeded(body.paymentId, 1));
    expect(res.status).toBe(200);
    expect(await orderStatus(body.id), 'Con 1 céntimo pagado de 5000 el pedido sigue pendiente.').toBe('pending');
  });

  it('un aviso de un pago desconocido se acepta sin cambiar ningún pedido', async () => {
    const { body } = await createOrder();
    const res = await deliver('evt_1', succeeded('pay_desconocido'));
    expect(res.status, 'Un pago desconocido no es un error para el proveedor: 200.').toBe(200);
    expect(await orderStatus(body.id)).toBe('pending');
  });

  it('el mismo aviso diez veces a la vez deja el pedido pagado y todo en 200', async () => {
    const { body } = await createOrder();
    const signed = signWebhook({ scheme: 'standard', secret: webhookSecret, id: 'evt_1', payload: succeeded(body.paymentId) });
    const responses = await Promise.all(
      Array.from({ length: 10 }, () => http().post('/webhooks/payments').set(signed.headers).send(signed.body)),
    );
    expect(responses.map((r) => r.status), 'Los diez avisos deberían responder 200.').toEqual(Array(10).fill(200));
    expect(await orderStatus(body.id)).toBe('paid');
  });
}, 60_000);
