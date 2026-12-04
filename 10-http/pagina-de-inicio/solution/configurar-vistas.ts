import { join } from 'node:path';
import type { NestExpressApplication } from '@nestjs/platform-express';

// Exercise: tell the application where the templates live (the `views` folder next to this file)
// and that they are Handlebars files (`.hbs`).
export function configurarVistas(app: NestExpressApplication): void {
  app.setBaseViewsDir(join(import.meta.dirname, 'views'));
  app.setViewEngine('hbs');
}
