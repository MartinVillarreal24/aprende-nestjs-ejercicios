import type { Type } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { INestApplication } from '@nestjs/common';

// Exercise: when the application is closed, open connections must be closed at once instead of
// waiting for them to finish (a long download would otherwise delay the shutdown).
export async function crearApp(modulo: Type<unknown>): Promise<INestApplication> {
  const app = await NestFactory.create(modulo, { logger: false, forceCloseConnections: true });
  return app;
}
