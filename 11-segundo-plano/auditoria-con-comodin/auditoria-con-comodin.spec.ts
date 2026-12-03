import { EventEmitter2 } from '@nestjs/event-emitter';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { AuditoriaModule, AuditoriaOyente } from './auditoria.js';

async function arrancar() {
  const moduleRef = await Test.createTestingModule({ imports: [AuditoriaModule] }).compile();
  await moduleRef.init();
  return { emisor: moduleRef.get(EventEmitter2), oyente: moduleRef.get(AuditoriaOyente) };
}

describe('auditoria-con-comodin', () => {
  it('recibe los eventos pedido.creado y pedido.cancelado', async () => {
    const { emisor, oyente } = await arrancar();

    emisor.emit('pedido.creado', { id: 1 });
    emisor.emit('pedido.cancelado', { id: 2 });

    expect(
      oyente.registro,
      'El oyente debería anotar "pedido 1" y "pedido 2". Activa wildcard: true en EventEmitterModule.forRoot() y escucha el patrón "pedido.*".',
    ).toEqual(['pedido 1', 'pedido 2']);
  });

  it('ignora los eventos de otros nombres', async () => {
    const { emisor, oyente } = await arrancar();

    emisor.emit('usuario.creado', { id: 9 });
    emisor.emit('pedido.creado', { id: 1 });

    expect(oyente.registro, 'Solo deberían anotarse los eventos "pedido.*", no "usuario.creado".').toEqual(['pedido 1']);
  });

  it('un patrón con un solo asterisco no baja a más niveles', async () => {
    const { emisor, oyente } = await arrancar();

    emisor.emit('pedido.linea.agregada', { id: 5 });

    expect(oyente.registro, '"pedido.*" cubre un solo nivel: "pedido.linea.agregada" no debería anotarse.').toEqual([]);
  });
});
