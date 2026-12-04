import type { Type } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import compression from 'compression';

// Exercise: compress the responses of the application (gzip, deflate or Brotli, whichever the
// client accepts) using the `compression` package, registered for the whole application.
export async function crearApp(modulo: Type<unknown>): Promise<NestExpressApplication> {
  const app = await NestFactory.create<NestExpressApplication>(modulo, { logger: false });
  app.use(compression());
  return app;
}
