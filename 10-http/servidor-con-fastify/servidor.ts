import { Injectable } from '@nestjs/common';
import type { Type } from '@nestjs/common';
import { HttpAdapterHost, NestFactory } from '@nestjs/core';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';

// Exercise 1: build the application on Fastify instead of Express.
export async function crearApp(modulo: Type<unknown>): Promise<NestFastifyApplication> {
  const app = await NestFactory.create<NestFastifyApplication>(modulo, { logger: false });
  return app;
}

// Exercise 2: this service reports which HTTP adapter is running. Inject HttpAdapterHost and use
// the adapter it holds. `tipo()` returns the adapter's type name; `conInject()` tells whether the
// underlying server instance has an `inject` function (a Fastify feature).
@Injectable()
export class InfoServidor {
  tipo(): string {
    return 'desconocido';
  }

  conInject(): boolean {
    return false;
  }
}
