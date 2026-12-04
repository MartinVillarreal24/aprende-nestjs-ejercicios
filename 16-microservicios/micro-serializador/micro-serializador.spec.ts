import { Controller, type INestMicroservice } from '@nestjs/common';
import { MessagePattern, RpcException, Transport } from '@nestjs/microservices';
import { Test } from '@nestjs/testing';
import type { AddressInfo, Server } from 'node:net';
import { lastValueFrom } from 'rxjs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ClienteConErrores } from './errores.js';

@Controller()
class ServicioFalso {
  @MessagePattern('con-mensaje')
  conMensaje() {
    throw new RpcException('Credenciales inválidas');
  }

  @MessagePattern('con-codigo')
  conCodigo() {
    throw new RpcException({ codigo: 'SIN_STOCK' });
  }

  @MessagePattern('ok')
  ok() {
    return 'bien';
  }
}

describe('micro-serializador', () => {
  let app: INestMicroservice;
  let cliente: ClienteConErrores;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ controllers: [ServicioFalso] }).compile();
    app = moduleRef.createNestMicroservice({ transport: Transport.TCP, options: { host: '127.0.0.1', port: 0 }, logger: false });
    await app.listen();
    const { port } = app.unwrap<Server>().address() as AddressInfo;
    cliente = new ClienteConErrores({ host: '127.0.0.1', port });
  });

  afterAll(async () => {
    await cliente.close();
    await app.close();
  });

  const fallo = (patron: string) => lastValueFrom(cliente.send(patron, 1)).then(() => expect.fail(`"${patron}" debería fallar.`), (e) => e);

  it('las respuestas buenas no cambian', async () => {
    expect(await lastValueFrom(cliente.send('ok', 1))).toBe('bien');
  });

  it('un error con mensaje llega como un Error de verdad', async () => {
    const error = await fallo('con-mensaje');
    expect(error, 'El cliente debería convertir el error en una instancia de Error.').toBeInstanceOf(Error);
    expect((error as Error).message).toBe('Credenciales inválidas');
  });

  it('un error sin mensaje también llega como un Error', async () => {
    const error = await fallo('con-codigo');
    expect(error, 'Aunque el servicio envíe un objeto sin mensaje, debería llegar un Error.').toBeInstanceOf(Error);
    expect(typeof (error as Error).message).toBe('string');
  });
});
