import type { I18nCatalogs } from '@nestjs/i18n';

export const catalogs: I18nCatalogs = {
  en: {
    orders: {
      confirmed: 'Order #{id} is confirmed.',
      items: {
        one: '{count} item',
        other: '{count} items',
      },
    },
  },
  es: {
    orders: {
      confirmed: 'El pedido #{id} está confirmado.',
      items: {
        one: '{count} artículo',
        other: '{count} artículos',
      },
    },
  },
};
