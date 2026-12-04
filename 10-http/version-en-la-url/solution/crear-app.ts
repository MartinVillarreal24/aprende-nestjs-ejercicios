import type { Type } from '@nestjs/common';
import { VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { INestApplication } from '@nestjs/common';

// Exercise: the API must be versioned in the URL (`/v1/...`, `/v2/...`) and a controller that
// declares no version must answer as version 1.
export async function crearApp(modulo: Type<unknown>): Promise<INestApplication> {
  const app = await NestFactory.create(modulo, { logger: false });
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
  return app;
}
