import { Controller, Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ClientsModule, EventPattern, MessagePattern, type MicroserviceOptions, Payload, RpcException } from '@nestjs/microservices';
import type { ClientProxy } from '@nestjs/microservices';
import { type Observable, from, lastValueFrom, toArray } from 'rxjs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MemoriaClient, MemoriaServer } from './memoria.js';

const eventos: unknown[] = [];

/** Waits for a stream, but gives up after a second so a transport that never answers fails fast. */
function respuesta<T>(origen: Observable<T>, mensaje = 'El cliente no recibió respuesta: ¿llama publish() al servidor y éste responde con send()?'): Promise<T> {
  let temporizador: NodeJS.Timeout;
  const limite = new Promise<never>((_, rechazar) => {
    temporizador = setTimeout(() => rechazar(new Error(mensaje)), 1000);
  });
  return Promise.race([lastValueFrom(origen), limite]).finally(() => clearTimeout(temporizador));
}

@Controller()
class ServicioFalso {
  @MessagePattern({ cmd: 'doble' })
  doble(@Payload() n: number) {
    return n * 2;
  }

  @MessagePattern('rango')
  rango(@Payload() n: number) {
    return from(Array.from({ length: n }, (_, i) => i + 1));
  }

  @MessagePattern('falla')
  falla() {
    throw new RpcException('mal');
  }

  @EventPattern('hecho')
  hecho(@Payload() datos: unknown) {
    eventos.push(datos);
  }
}

@Module({ controllers: [ServicioFalso] })
class Servicio {}

@Module({ imports: [ClientsModule.register([{ name: 'MEM', customClass: MemoriaClient, options: { nombre: 'calc' } }])] })
class Cliente {}

@Module({ imports: [ClientsModule.register([{ name: 'EFI', customClass: MemoriaClient, options: { nombre: 'efimero' } }])] })
class ClienteEfimero {}

describe('micro-memoria', () => {
  let servicio: Awaited<ReturnType<typeof NestFactory.createMicroservice>>;
  let cliente: Awaited<ReturnType<typeof NestFactory.createApplicationContext>>;
  let proxy: ClientProxy;

  beforeAll(async () => {
    servicio = await NestFactory.createMicroservice<MicroserviceOptions>(Servicio, { strategy: new MemoriaServer('calc'), logger: false });
    await servicio.listen();
    cliente = await NestFactory.createApplicationContext(Cliente, { logger: false });
    proxy = cliente.get<ClientProxy>('MEM');
  });

  afterAll(async () => {
    await cliente.close();
    await servicio.close();
  });

  it('responde a una petición con un patrón de objeto', async () => {
    expect(await respuesta(proxy.send({ cmd: 'doble' }, 21)), 'send({ cmd: "doble" }, 21) debería responder 42.').toBe(42);
  });

  it('entrega cada valor de un flujo', async () => {
    expect(await respuesta(proxy.send('rango', 3).pipe(toArray())), 'Un manejador que devuelve un Observable envía un valor por elemento.').toEqual([1, 2, 3]);
  });

  it('entrega los eventos a su manejador', async () => {
    await respuesta(proxy.emit('hecho', { id: 1 }), 'emit() no terminó: ¿dispatchEvent llama al servidor?');
    expect(eventos, 'El manejador del evento "hecho" debería haberse ejecutado con los datos.').toEqual([{ id: 1 }]);
  });

  it('propaga los errores del manejador y avisa si no hay manejador', async () => {
    const error = await respuesta(proxy.send('falla', 1)).then(() => expect.fail('"falla" debería fallar.'), (e) => e);
    expect(error, 'El error de una RpcException llega como { status: "error", message }.').toEqual({ status: 'error', message: 'mal' });
    const sinManejador = await respuesta(proxy.send('nada', 1)).then(() => expect.fail('"nada" no tiene manejador.'), (e) => e);
    expect(sinManejador).toBe('There is no matching message handler defined in the remote service.');
  });

  it('al cerrar el servidor, el cliente falla con un error claro', async () => {
    const otro = await NestFactory.createMicroservice<MicroserviceOptions>(Servicio, { strategy: new MemoriaServer('efimero'), logger: false });
    await otro.listen();
    const ctx = await NestFactory.createApplicationContext(ClienteEfimero, { logger: false });
    const efimero = ctx.get<ClientProxy>('EFI');
    expect(await respuesta(efimero.send({ cmd: 'doble' }, 1)), 'Mientras el servidor escucha, responde.').toBe(2);
    await otro.close();
    const error = await respuesta(efimero.send({ cmd: 'doble' }, 1)).then(() => expect.fail('Con el servidor cerrado debería fallar.'), (e) => e);
    expect((error as Error).message, 'Cuando nadie escucha, el cliente debería fallar con el mensaje del error.').toContain('Nobody is listening');
    await ctx.close();
  });
});
