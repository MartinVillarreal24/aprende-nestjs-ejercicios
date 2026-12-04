import { CanActivate, Controller, ExecutionContext, Get, Injectable, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ClientProxyFactory, MessagePattern, Payload, Transport } from '@nestjs/microservices';
import type { ClientProxy } from '@nestjs/microservices';
import type { INestApplication } from '@nestjs/common';
import { createServer } from 'node:net';
import { firstValueFrom } from 'rxjs';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { crearApp } from './crear-app.js';

const contextos: string[] = [];

@Injectable()
class EspiaGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    contextos.push(context.getType());
    return true;
  }
}

@Controller()
class CalculadoraController {
  @Get('salud')
  salud(): { ok: boolean } {
    return { ok: true };
  }

  @MessagePattern({ cmd: 'doble' }, Transport.TCP)
  doble(@Payload() n: number): number {
    return n * 2;
  }
}

@Module({
  controllers: [CalculadoraController],
  providers: [{ provide: APP_GUARD, useClass: EspiaGuard }],
})
class AppModule {}

function puertoLibre(): Promise<number> {
  return new Promise((resolve) => {
    const servidor = createServer();
    servidor.listen(0, '127.0.0.1', () => {
      const { port } = servidor.address() as { port: number };
      servidor.close(() => resolve(port));
    });
  });
}

describe('app-hibrida: crearApp()', () => {
  let app: INestApplication;
  let cliente: ClientProxy;

  beforeAll(async () => {
    const puerto = await puertoLibre();
    app = await crearApp(AppModule, puerto);
    await app.listen(0);
    cliente = ClientProxyFactory.create({ transport: Transport.TCP, options: { host: '127.0.0.1', port: puerto } });
  });

  afterAll(async () => {
    cliente?.close();
    await app.close();
  });

  it('responde por HTTP', async () => {
    const res = await request(app.getHttpServer()).get('/salud');
    expect(res.body).toEqual({ ok: true });
  });

  it('responde por TCP', async () => {
    const resultado = await firstValueFrom(cliente.send({ cmd: 'doble' }, 21));
    expect(resultado, 'El mensaje { cmd: \'doble\' } con 21 debería devolver 42. Conecta el microservicio con app.connectMicroservice(...) y arráncalo con app.startAllMicroservices().').toBe(42);
  });

  it('el microservicio también pasa por los guards globales', async () => {
    contextos.length = 0;
    await firstValueFrom(cliente.send({ cmd: 'doble' }, 1));
    expect(contextos, 'El guard global debería haberse ejecutado en un contexto "rpc". Pasa { inheritAppConfig: true } a connectMicroservice.').toContain('rpc');
  });
});
