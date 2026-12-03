import { Test } from '@nestjs/testing';
import { I18nModule, I18nService, InMemoryI18nLoader } from '@nestjs/i18n';
import { beforeAll, describe, expect, it } from 'vitest';
import { catalogs } from './catalogs.js';

describe('catalogo-de-mensajes', () => {
  let i18n: I18nService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        I18nModule.forRoot({
          defaultLocale: 'en',
          supportedLocales: ['en', 'es'],
          loader: new InMemoryI18nLoader(catalogs),
          missingKey: 'throw',
        }),
      ],
    }).compile();
    await moduleRef.init();
    i18n = moduleRef.get(I18nService);
  });

  it('traduce el mensaje con marcador en inglés y en español', () => {
    expect(
      i18n.translate('orders.confirmed', { locale: 'en', args: { id: 7 } }),
      'En inglés debería decir "Order #7 is confirmed."',
    ).toBe('Order #7 is confirmed.');
    expect(
      i18n.translate('orders.confirmed', { locale: 'es', args: { id: 7 } }),
      'En español debería decir "El pedido #7 está confirmado."',
    ).toBe('El pedido #7 está confirmado.');
  });

  it('elige la forma singular o plural según count', () => {
    expect(i18n.translate('orders.items', { locale: 'en', args: { count: 1 } }), 'count=1 en inglés: "1 item".').toBe('1 item');
    expect(i18n.translate('orders.items', { locale: 'en', args: { count: 3 } }), 'count=3 en inglés: "3 items".').toBe('3 items');
    expect(i18n.translate('orders.items', { locale: 'es', args: { count: 1 } }), 'count=1 en español: "1 artículo".').toBe('1 artículo');
    expect(i18n.translate('orders.items', { locale: 'es', args: { count: 5 } }), 'count=5 en español: "5 artículos".').toBe('5 artículos');
  });
});
