import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import {
  AcceptLanguageLocaleResolver,
  I18nModule,
  InMemoryI18nLoader,
  QueryLocaleResolver,
} from '@nestjs/i18n';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { OrdersController } from './orders.controller.js';

const catalogs = {
  en: {
    orders: {
      confirmed: 'Thank you! Order #{id} is confirmed: {items}.',
      notFound: 'Order #{id} was not found.',
      items: { one: '{count} item', other: '{count} items' },
    },
  },
  es: {
    orders: {
      confirmed: '¡Gracias! El pedido #{id} está confirmado: {items}.',
      notFound: 'No se encontró el pedido #{id}.',
      items: { one: '{count} artículo', other: '{count} artículos' },
    },
  },
};

describe('pedido-en-tu-idioma', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        I18nModule.forRoot({
          defaultLocale: 'en',
          supportedLocales: ['en', 'es'],
          loader: new InMemoryI18nLoader(catalogs),
          resolvers: [new QueryLocaleResolver('lang'), new AcceptLanguageLocaleResolver()],
        }),
      ],
      controllers: [OrdersController],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('confirma el pedido en español con el plural correcto', async () => {
    const res = await request(app.getHttpServer())
      .post('/orders')
      .set('Accept-Language', 'es')
      .send({ cantidad: 3 });

    expect(res.body.message, 'Con Accept-Language: es y cantidad 3 debería decir "¡Gracias! El pedido #1001 está confirmado: 3 artículos."').toBe(
      '¡Gracias! El pedido #1001 está confirmado: 3 artículos.',
    );
  });

  it('confirma el pedido en inglés, el idioma por defecto', async () => {
    const res = await request(app.getHttpServer()).post('/orders').send({ cantidad: 1 });

    expect(res.body.message, 'Sin idioma pedido y cantidad 1 debería decir "Thank you! Order #1001 is confirmed: 1 item."').toBe(
      'Thank you! Order #1001 is confirmed: 1 item.',
    );
  });

  it('el 404 se escribe en el idioma de la petición', async () => {
    const res = await request(app.getHttpServer()).get('/orders/7?lang=es');

    expect(res.status, 'Un pedido inexistente debería dar 404.').toBe(404);
    expect(res.body.message, 'El mensaje del 404 debería ser "No se encontró el pedido #7." con ?lang=es.').toBe('No se encontró el pedido #7.');
  });
});
