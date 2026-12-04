import { createClient } from '@libsql/client';
import { PasswordHasher } from '@nestjs/authentication';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, afterAll, beforeAll } from 'vitest';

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

// The secret is read when your project's files are loaded, so it is set first
// and your files are imported afterwards.
process.env.JWT_SECRET = 'a-secret-of-at-least-32-bytes-for-tests!!';

describe('proyecto-tienda: API de la tienda', () => {
  let app: INestApplication;
  let carpeta: string;
  let dbUrl: string;
  let server: ReturnType<INestApplication['getHttpServer']>;
  let staff: string;
  let ana: string;

  async function signIn(email: string): Promise<string> {
    await request(server).post('/auth/sign-up').send({ email, password: 'password-largo' });
    const res = await request(server).post('/auth/token').send({ email, password: 'password-largo' });
    return res.body.accessToken;
  }

  // The only way to become staff is outside the API: change the role in the database.
  async function makeStaff(email: string) {
    const client = createClient({ url: dbUrl });
    await client.execute({ sql: "UPDATE users SET role = 'staff' WHERE email = ?", args: [email] });
    client.close();
  }

  const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

  async function createProduct(name: string, priceCents: number, stock: number): Promise<number> {
    const res = await request(server).post('/products').set(auth(staff)).send({ name, priceCents, stock });
    expect(res.status, `POST /products como personal debería responder 201 y respondió ${res.status}: ${JSON.stringify(res.body)}`).toBe(201);
    return res.body.id;
  }

  async function putInCart(token: string, productId: number, quantity: number) {
    return request(server).put(`/cart/items/${productId}`).set(auth(token)).send({ quantity });
  }

  beforeEach(async () => {
    carpeta = mkdtempSync(join(tmpdir(), 'tienda-'));
    dbUrl = `file:${join(carpeta, 'test.db')}`;
    process.env.DATABASE_URL = dbUrl;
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
    staff = await signIn('staff@tienda.com');
    await makeStaff('staff@tienda.com');
    ana = await signIn('ana@tienda.com');
  });

  afterEach(async () => {
    await app.close();
    rmSync(carpeta, { recursive: true, force: true });
  });

  it('solo el personal crea productos y cualquiera ve el catálogo', async () => {
    const anonimo = await request(server).post('/products').send({ name: 'Taza', priceCents: 1500 });
    expect(anonimo.status, 'Sin sesión, POST /products debería responder 401.').toBe(401);
    const cliente = await request(server).post('/products').set(auth(ana)).send({ name: 'Taza', priceCents: 1500 });
    expect(cliente.status, 'Un cliente (no personal) debería recibir 403 al crear un producto.').toBe(403);

    const id = await createProduct('Taza', 1500, 5);
    const lista = await request(server).get('/products');
    expect(lista.status, 'GET /products es público y debería responder 200.').toBe(200);
    expect(lista.body, 'El catálogo debería listar el producto creado.').toEqual([
      { id, name: 'Taza', priceCents: 1500, stock: 5, active: true },
    ]);
    const uno = await request(server).get(`/products/${id}`);
    expect(uno.body.name, 'GET /products/:id debería devolver el producto.').toBe('Taza');
  });

  it('rechaza precios con decimales, claves desconocidas y usa stock 0 por defecto', async () => {
    const decimal = await request(server).post('/products').set(auth(staff)).send({ name: 'Taza', priceCents: 19.99 });
    expect(decimal.status, 'Un precio con decimales (priceCents: 19.99) debería ser 400.').toBe(400);
    const extra = await request(server).post('/products').set(auth(staff)).send({ name: 'Taza', priceCents: 1500, color: 'rojo' });
    expect(extra.status, 'Una clave desconocida debería ser 400.').toBe(400);
    const sinStock = await request(server).post('/products').set(auth(staff)).send({ name: '  Taza  ', priceCents: 1500 });
    expect(sinStock.status, 'Crear sin stock debería funcionar (201).').toBe(201);
    expect(sinStock.body.stock, 'Sin stock en el cuerpo, el stock debería empezar en 0.').toBe(0);
    expect(sinStock.body.name, 'El nombre debería guardarse sin espacios sobrantes.').toBe('Taza');
  });

  it('actualizar solo el precio no toca el stock y un producto inactivo sale del catálogo', async () => {
    const id = await createProduct('Taza', 1500, 3);
    const cambio = await request(server).patch(`/products/${id}`).set(auth(staff)).send({ priceCents: 1800 });
    expect(cambio.status, 'PATCH /products/:id como personal debería responder 200.').toBe(200);
    expect(cambio.body.stock, 'Al cambiar solo el precio, el stock debería seguir en 3 (el valor por defecto no debe llegar a la actualización).').toBe(3);
    expect(cambio.body.priceCents).toBe(1800);

    const cliente = await request(server).patch(`/products/${id}`).set(auth(ana)).send({ priceCents: 1 });
    expect(cliente.status, 'Un cliente no debería poder editar productos (403).').toBe(403);

    await request(server).patch(`/products/${id}`).set(auth(staff)).send({ active: false });
    const lista = await request(server).get('/products');
    expect(lista.body, 'Un producto inactivo no debería aparecer en el catálogo.').toEqual([]);
  });

  it('PUT del carrito es idempotente y GET /cart indica la disponibilidad', async () => {
    const taza = await createProduct('Taza', 1500, 5);
    const escaso = await createProduct('Plato', 700, 1);
    expect((await request(server).get('/cart')).status, 'El carrito exige sesión (401).').toBe(401);

    await putInCart(ana, taza, 2);
    const repetido = await putInCart(ana, taza, 2);
    expect(repetido.status, 'PUT /cart/items/:productId debería responder 200.').toBe(200);
    expect(repetido.body, 'Repetir el PUT con la misma cantidad no debe sumar: una línea, total 3000.').toEqual({
      items: [{ productId: taza, name: 'Taza', priceCents: 1500, quantity: 2, available: true }],
      totalCents: 3000,
    });

    await putInCart(ana, escaso, 2);
    const carrito = await request(server).get('/cart').set(auth(ana));
    const plato = carrito.body.items.find((i: { productId: number }) => i.productId === escaso);
    expect(plato.available, 'Pedir 2 de un producto con stock 1 debería marcarse available: false.').toBe(false);

    const desconocido = await putInCart(ana, 999, 1);
    expect(desconocido.status, 'Un producto que no existe debería dar 404.').toBe(404);

    const quitar = await request(server).delete(`/cart/items/${escaso}`).set(auth(ana));
    expect(quitar.status, 'DELETE de una línea debería responder 204.').toBe(204);
    const despues = await request(server).get('/cart').set(auth(ana));
    expect(despues.body.items, 'Tras quitar una línea solo debería quedar la otra.').toHaveLength(1);
  });

  it('comprar convierte el carrito en pedido, descuenta el stock y vacía el carrito', async () => {
    const taza = await createProduct('Taza', 1500, 5);
    await putInCart(ana, taza, 2);
    const compra = await request(server).post('/orders').set(auth(ana));
    expect(compra.status, `POST /orders debería responder 201 y respondió ${compra.status}: ${JSON.stringify(compra.body)}`).toBe(201);
    expect(compra.body.status, 'El pedido nuevo debería estar en estado placed.').toBe('placed');
    expect(compra.body.totalCents, 'El total de 2 tazas a 1500 debería ser 3000.').toBe(3000);
    expect(compra.body.items, 'El pedido debería listar la línea comprada.').toEqual([
      { productId: taza, name: 'Taza', unitPriceCents: 1500, quantity: 2 },
    ]);

    const producto = await request(server).get(`/products/${taza}`);
    expect(producto.body.stock, 'El stock debería bajar de 5 a 3.').toBe(3);
    const carrito = await request(server).get('/cart').set(auth(ana));
    expect(carrito.body.items, 'El carrito debería quedar vacío tras comprar.').toEqual([]);

    const pedidos = await request(server).get('/orders').set(auth(ana));
    expect(pedidos.body, 'GET /orders debería listar mis pedidos.').toHaveLength(1);
    const uno = await request(server).get(`/orders/${compra.body.id}`).set(auth(ana));
    expect(uno.status, 'GET /orders/:id de mi pedido debería responder 200.').toBe(200);
    const otra = await signIn('bea@tienda.com');
    const ajeno = await request(server).get(`/orders/${compra.body.id}`).set(auth(otra));
    expect(ajeno.status, 'El pedido de otra persona debería verse como inexistente (404).').toBe(404);
  });

  it('el pedido conserva los precios del momento de la compra', async () => {
    const taza = await createProduct('Taza', 1500, 5);
    await putInCart(ana, taza, 2);
    const compra = await request(server).post('/orders').set(auth(ana));
    await request(server).patch(`/products/${taza}`).set(auth(staff)).send({ priceCents: 9999 });
    const pedido = await request(server).get(`/orders/${compra.body.id}`).set(auth(ana));
    expect(pedido.body.totalCents, 'Subir el precio después no debería cambiar el total del pedido (3000).').toBe(3000);
    expect(pedido.body.items[0].unitPriceCents, 'El precio por unidad del pedido debería seguir en 1500.').toBe(1500);
  });

  it('un carrito vacío y una pulsación doble no crean pedidos de más', async () => {
    const vacio = await request(server).post('/orders').set(auth(ana));
    expect(vacio.status, 'Comprar con el carrito vacío debería dar 400.').toBe(400);

    const taza = await createProduct('Taza', 1500, 5);
    await putInCart(ana, taza, 1);
    const primera = await request(server).post('/orders').set(auth(ana));
    const segunda = await request(server).post('/orders').set(auth(ana));
    expect(primera.status).toBe(201);
    expect(segunda.status, 'La segunda pulsación encuentra el carrito vacío: debería ser 400.').toBe(400);
    const pedidos = await request(server).get('/orders').set(auth(ana));
    expect(pedidos.body, 'Debería existir un solo pedido.').toHaveLength(1);
  });

  it('si falta stock en una línea no cambia nada: ni stock, ni carrito, ni pedidos', async () => {
    const taza = await createProduct('Taza', 1500, 5);
    const plato = await createProduct('Plato', 700, 1);
    await putInCart(ana, taza, 2);
    await putInCart(ana, plato, 2);
    const compra = await request(server).post('/orders').set(auth(ana));
    expect(compra.status, `Pedir 2 de un producto con stock 1 debería dar 409 y dio ${compra.status}.`).toBe(409);

    const producto = await request(server).get(`/products/${taza}`);
    expect(producto.body.stock, 'El stock de la taza debería seguir en 5: la compra se deshace entera.').toBe(5);
    const carrito = await request(server).get('/cart').set(auth(ana));
    expect(carrito.body.items, 'El carrito debería conservar las dos líneas.').toHaveLength(2);
    const pedidos = await request(server).get('/orders').set(auth(ana));
    expect(pedidos.body, 'No debería haberse creado ningún pedido.').toEqual([]);
  });

  it('diez compradores para la última unidad generan exactamente un pedido', async () => {
    const id = await createProduct('Última', 1000, 1);
    const tokens = await Promise.all(Array.from({ length: 10 }, (_, i) => signIn(`u${i}@tienda.com`)));
    for (const token of tokens) {
      await putInCart(token, id, 1);
    }
    const resultados = await Promise.all(tokens.map((token) => request(server).post('/orders').set(auth(token))));
    const estados = resultados.map((r) => r.status);
    expect(estados.filter((s) => s === 201), `Debería haber un solo 201 y hubo: ${estados.join(',')}`).toHaveLength(1);
    expect(estados.filter((s) => s === 409), `Los otros nueve deberían ser 409 y hubo: ${estados.join(',')}`).toHaveLength(9);
    const producto = await request(server).get(`/products/${id}`);
    expect(producto.body.stock, 'El stock final debería ser 0, nunca negativo.').toBe(0);
  });

  it('cancelar y enviar: el comprador cancela, el personal envía y solo uno gana', async () => {
    const taza = await createProduct('Taza', 1500, 5);
    await putInCart(ana, taza, 1);
    const { body: pedido } = await request(server).post('/orders').set(auth(ana));

    const enviarCliente = await request(server).post(`/orders/${pedido.id}/ship`).set(auth(ana));
    expect(enviarCliente.status, 'Enviar es cosa del personal: un cliente debería recibir 403.').toBe(403);
    const otra = await signIn('bea@tienda.com');
    const cancelarAjeno = await request(server).post(`/orders/${pedido.id}/cancel`).set(auth(otra));
    expect(cancelarAjeno.status, 'Cancelar el pedido de otra persona debería dar 404.').toBe(404);

    const [cancelar, enviar] = await Promise.all([
      request(server).post(`/orders/${pedido.id}/cancel`).set(auth(ana)),
      request(server).post(`/orders/${pedido.id}/ship`).set(auth(staff)),
    ]);
    const estados = [cancelar.status, enviar.status].sort();
    expect(estados, `Cancelar y enviar a la vez: uno debería dar 200 y el otro 409, y dieron ${estados.join(',')}.`).toEqual([200, 409]);

    const final = await request(server).get(`/orders/${pedido.id}`).set(auth(ana));
    expect(['shipped', 'cancelled'], 'El pedido debería quedar enviado o cancelado.').toContain(final.body.status);
  });
});
