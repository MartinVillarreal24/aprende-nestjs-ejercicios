import { Controller, type INestMicroservice, Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { MessagePattern, type MicroserviceOptions, Transport } from '@nestjs/microservices';

@Controller()
export class HolaController {
  @MessagePattern('hola')
  hola(): string {
    return 'hola desde el microservicio';
  }
}

@Module({ controllers: [HolaController] })
export class HolaModule {}

/**
 * Starts HolaModule as a TCP microservice on 127.0.0.1 and the given port
 * (0 lets the system pick a free one), and returns the running application.
 */
export async function arrancar(puerto: number): Promise<INestMicroservice> {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(HolaModule, {
    transport: Transport.TCP,
    options: { host: '127.0.0.1', port: puerto },
    logger: false,
  });
  await app.listen();
  return app;
}
