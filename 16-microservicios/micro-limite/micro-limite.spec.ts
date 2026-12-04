import { Controller, type INestMicroservice, ServiceUnavailableException } from '@nestjs/common';
import { ClientsModule, MessagePattern, Payload, RpcException, Transport } from '@nestjs/microservices';
import { Test, type TestingModule } from '@nestjs/testing';
import type { AddressInfo, Server } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CATALOGO, ConsultaService } from './consulta.js';

@Controller()
class CatalogoFalso {
  @MessagePattern({ cmd: 'nombre' })
  nombre(@Payload() id: number): Promise<string> {
    if (id === 1) return Promise.resolve('Lápiz');
    if (id === 2) throw new RpcException('Producto inexistente');
    return new Promise(() => {}); // never answers
  }
}

function esperar<T>(promesa: Promise<T>, ms: number): Promise<T | 'sin-respuesta'> {
  let temporizador: NodeJS.Timeout;
  const limite = new Promise<'sin-respuesta'>((resolve) => {
    temporizador = setTimeout(() => resolve('sin-respuesta'), ms);
  });
  return Promise.race([promesa, limite]).finally(() => clearTimeout(temporizador));
}

describe('micro-limite', () => {
  let catalogo: INestMicroservice;
  let modulo: TestingModule;
  let servicio: ConsultaService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ controllers: [CatalogoFalso] }).compile();
    catalogo = moduleRef.createNestMicroservice({ transport: Transport.TCP, options: { host: '127.0.0.1', port: 0 } });
    await catalogo.listen();
    const { port } = catalogo.unwrap<Server>().address() as AddressInfo;
    modulo = await Test.createTestingModule({
      imports: [ClientsModule.register([{ name: CATALOGO, transport: Transport.TCP, options: { host: '127.0.0.1', port } }])],
      providers: [ConsultaService],
    }).compile();
    servicio = modulo.get(ConsultaService);
  });

  afterAll(async () => {
    await modulo.close();
    await catalogo.close();
  });

  it('devuelve la respuesta cuando el catálogo contesta a tiempo', async () => {
    expect(await servicio.consultar(1), 'Con respuesta rápida deberías devolver el nombre.').toBe('Lápiz');
  });

  it('lanza ServiceUnavailableException cuando el catálogo no contesta', async () => {
    const resultado = await esperar(servicio.consultar(3).catch((error) => error), 1500);
    expect(resultado, 'Pasó más de un segundo y medio sin respuesta ni error: aplica el operador timeout de RxJS.').not.toBe('sin-respuesta');
    expect(resultado, 'Si el catálogo no responde, el error debería ser ServiceUnavailableException.').toBeInstanceOf(ServiceUnavailableException);
    expect((resultado as Error).message).toBe('El catálogo no responde');
  });

  it('deja pasar los demás errores sin convertirlos en 503', async () => {
    const error = await servicio.consultar(2).catch((e) => e);
    expect(error, 'Un error del catálogo (no un timeout) no debería convertirse en ServiceUnavailableException.').not.toBeInstanceOf(ServiceUnavailableException);
    expect(error, 'El error original del catálogo debería llegar intacto.').toEqual({ status: 'error', message: 'Producto inexistente' });
  });
});
