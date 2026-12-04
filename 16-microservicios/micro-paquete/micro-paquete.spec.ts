import { Controller, type INestMicroservice } from '@nestjs/common';
import { MessagePattern, Payload, RpcException, Transport } from '@nestjs/microservices';
import { Test } from '@nestjs/testing';
import type { AddressInfo, Server } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { codificar, decodificar, peticionCruda } from './paquete.js';

@Controller()
class ServicioFalso {
  @MessagePattern('doble')
  doble(@Payload() n: number): number {
    return n * 2;
  }

  @MessagePattern('eco')
  eco(@Payload() texto: string): string {
    return texto;
  }

  @MessagePattern('falla')
  falla(): never {
    throw new RpcException('no se pudo');
  }
}

describe('micro-paquete', () => {
  let app: INestMicroservice;
  let puerto: number;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ controllers: [ServicioFalso] }).compile();
    app = moduleRef.createNestMicroservice({ transport: Transport.TCP, options: { host: '127.0.0.1', port: 0 } });
    await app.listen();
    puerto = (app.unwrap<Server>().address() as AddressInfo).port;
  });

  afterAll(async () => {
    await app.close();
  });

  it('codifica con el largo del JSON, una almohadilla y el JSON', () => {
    const paquete = { pattern: 'sum', data: [1, 2], id: 'b7e1c0' };
    expect(codificar(paquete), 'El formato es <largo>#<json>, con el largo de String#length.').toBe(
      '44#{"pattern":"sum","data":[1,2],"id":"b7e1c0"}',
    );
  });

  it('cuenta el largo en unidades de String#length, no en bytes', () => {
    const texto = codificar({ data: 'canción' });
    const largo = Number(texto.slice(0, texto.indexOf('#')));
    expect(largo, 'Una letra con tilde ocupa 2 bytes pero cuenta 1 en String#length.').toBe(JSON.stringify({ data: 'canción' }).length);
  });

  it('decodifica lo que sigue a la primera almohadilla', () => {
    expect(decodificar('46#{"response":3,"isDisposed":true,"id":"b7e1c0"}'), 'decodificar debería devolver el objeto del JSON.').toEqual({
      response: 3,
      isDisposed: true,
      id: 'b7e1c0',
    });
    expect(decodificar('9#{"a":"#1"}'), 'Solo la primera almohadilla separa el largo: las demás son parte del JSON.').toEqual({ a: '#1' });
  });

  it('habla con el servicio sin usar @nestjs/microservices', async () => {
    const respuesta = await peticionCruda(puerto, 'doble', 21);
    expect(respuesta, 'La respuesta lleva el valor, isDisposed y el mismo id de la petición.').toEqual({
      response: 42,
      isDisposed: true,
      id: 'peticion-1',
    });
    expect((await peticionCruda(puerto, 'eco', 'canción')).response, 'Los textos con tilde también deberían viajar bien.').toBe('canción');
  });

  it('un error del servicio llega en el campo err', async () => {
    const respuesta = await peticionCruda(puerto, 'falla', 1);
    expect(respuesta.err, 'Cuando el manejador falla, la respuesta trae "err" en lugar de "response".').toEqual({ status: 'error', message: 'no se pudo' });
  });
});
