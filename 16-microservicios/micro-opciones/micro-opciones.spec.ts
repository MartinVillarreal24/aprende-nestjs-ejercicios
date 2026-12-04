import { Controller, Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ClientProxyFactory, MessagePattern, type MicroserviceOptions, Transport } from '@nestjs/microservices';
import type { AddressInfo, Server } from 'node:net';
import { lastValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { opciones } from './opciones.js';

@Controller()
class LentoController {
  @MessagePattern('lento')
  async lento(): Promise<string> {
    await new Promise((resolve) => setTimeout(resolve, 600));
    return 'terminé';
  }
}

@Module({ controllers: [LentoController] })
class LentoModule {}

describe('micro-opciones', () => {
  it('sigue en TCP y escucha en 127.0.0.1', () => {
    const resultado = opciones(4321) as { transport: Transport; options: { host: string; port: number } };
    expect(resultado.transport, 'El servicio debe seguir usando Transport.TCP.').toBe(Transport.TCP);
    expect(resultado.options.host, 'El host debe seguir siendo 127.0.0.1.').toBe('127.0.0.1');
    expect(resultado.options.port, 'El puerto debe ser el que recibe la función.').toBe(4321);
  });

  it('espera como máximo 3 segundos a las peticiones en curso', () => {
    const { options } = opciones(0) as { options: { gracePeriod?: number } };
    expect(options.gracePeriod, 'Pon gracePeriod: 3000 (milisegundos) para esperar como máximo 3 segundos.').toBe(3000);
  });

  it('al cerrar, la petición en curso termina en vez de cortarse', async () => {
    const app = await NestFactory.createMicroservice<MicroserviceOptions>(LentoModule, { ...opciones(0), logger: false });
    await app.listen();
    const { port } = app.unwrap<Server>().address() as AddressInfo;
    const cliente = ClientProxyFactory.create({ transport: Transport.TCP, options: { host: '127.0.0.1', port } });

    const pendiente = lastValueFrom(cliente.send<string>('lento', 1)).then(
      (respuesta) => ({ respuesta }),
      (error) => ({ error: error?.message ?? String(error) }),
    );
    await new Promise((resolve) => setTimeout(resolve, 150));
    await app.close();

    expect(await pendiente, 'La petición que ya estaba en curso debería recibir su respuesta. Activa gracefulShutdown.').toEqual({ respuesta: 'terminé' });
    await cliente.close();
  });
});
