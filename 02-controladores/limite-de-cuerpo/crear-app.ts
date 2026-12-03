import type { Type } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';

// Exercise: build the application so that
// 1. `req.rawBody` is available in controllers, and
// 2. JSON bodies up to 2mb are accepted (the Express default is 100kb).
export async function crearApp(modulo: Type<unknown>): Promise<NestExpressApplication> {
  const app = await NestFactory.create<NestExpressApplication>(modulo, { logger: false });
  return app;
}
