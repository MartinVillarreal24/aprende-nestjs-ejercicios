import type { Type } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';

export async function crearApp(modulo: Type<unknown>): Promise<NestExpressApplication> {
  const app = await NestFactory.create<NestExpressApplication>(modulo, {
    logger: false,
    rawBody: true,
  });
  app.useBodyParser('json', { limit: '2mb' });
  return app;
}
