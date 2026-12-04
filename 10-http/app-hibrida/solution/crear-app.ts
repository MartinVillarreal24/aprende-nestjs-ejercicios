import type { INestApplication, Type } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { Transport } from '@nestjs/microservices';
import type { MicroserviceOptions } from '@nestjs/microservices';

// Exercise: make a hybrid application. Besides its HTTP server it must listen on a TCP
// microservice transport at 127.0.0.1:<puertoTcp>, and the microservice must also run the
// global guards (APP_GUARD) of the module. Start the microservice before returning; the test
// starts the HTTP server.
export async function crearApp(modulo: Type<unknown>, puertoTcp: number): Promise<INestApplication> {
  const app = await NestFactory.create(modulo, { logger: false });
  app.connectMicroservice<MicroserviceOptions>(
    { transport: Transport.TCP, options: { host: '127.0.0.1', port: puertoTcp } },
    { inheritAppConfig: true },
  );
  await app.startAllMicroservices();
  return app;
}
