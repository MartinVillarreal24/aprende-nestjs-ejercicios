import type { I18nCatalogs } from '@nestjs/i18n';

// Exercise: write the catalogs of the "orders" namespace, in English (en) and
// Spanish (es). Placeholders go in curly braces.
// - orders.confirmed: "Order #{id} is confirmed." / "El pedido #{id} está confirmado."
// - orders.items: a plural message with the forms "one" and "other":
//   "{count} item" / "{count} items" and "{count} artículo" / "{count} artículos"
export const catalogs: I18nCatalogs = {
  en: {},
  es: {},
};
