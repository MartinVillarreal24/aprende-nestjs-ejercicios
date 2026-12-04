import { type ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';
import type { AddressInfo, Server } from 'node:net';
import { lastValueFrom } from 'rxjs';
import { afterEach, describe, expect, it } from 'vitest';
import { arrancar } from './arranque.js';

describe('micro-arranque', () => {
  const abiertos: Array<{ close(): unknown }> = [];

  afterEach(async () => {
    for (const abierto of abiertos.splice(0)) {
      await abierto.close();
    }
  });

  it('arranca un microservicio TCP que responde en el puerto pedido', async () => {
    let app;
    try {
      app = await arrancar(0);
    } catch (error) {
      return expect.fail(`arrancar() falló: ${(error as Error).message}`);
    }
    abiertos.push(app);
    const direccion = app.unwrap<Server>().address() as AddressInfo | null;
    expect(direccion, 'El servidor debería estar escuchando después de arrancar(): ¿llamaste a listen()?').not.toBeNull();

    const client: ClientProxy = ClientProxyFactory.create({
      transport: Transport.TCP,
      options: { host: '127.0.0.1', port: direccion!.port },
    });
    abiertos.push(client);
    const respuesta = await lastValueFrom(client.send<string>('hola', 'x'));
    expect(respuesta, 'El patrón "hola" debería responder con el texto del controlador.').toBe('hola desde el microservicio');
  });

  it('usa el puerto que recibe como argumento', async () => {
    const primero = await arrancar(0).catch(() => null);
    if (!primero) {
      return expect.fail('arrancar() todavía no devuelve la aplicación.');
    }
    const { port } = primero.unwrap<Server>().address() as AddressInfo;
    await primero.close();

    const segundo = await arrancar(port);
    abiertos.push(segundo);
    const direccion = segundo.unwrap<Server>().address() as AddressInfo;
    expect(direccion.port, 'El servicio debería escuchar en el puerto que le pasas, no en uno fijo.').toBe(port);
  });
});
