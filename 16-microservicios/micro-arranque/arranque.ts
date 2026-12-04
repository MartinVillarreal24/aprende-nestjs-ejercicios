import { Controller, type INestMicroservice, Module } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';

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
  // TODO: create the microservice with NestFactory.createMicroservice, using Transport.TCP,
  // the host '127.0.0.1' and the port received; call listen() before returning it.
  throw new Error('Todavía no está implementado');
}
