import { RequestMethod } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';

export function configurarApp(app: INestApplication): void {
  app.setGlobalPrefix('api', {
    exclude: [{ path: 'salud', method: RequestMethod.GET }],
  });
}
