import { KafkaContext } from '@nestjs/microservices';
import { describe, expect, it, vi } from 'vitest';
import { Almacen, IngresoController } from './ingreso.js';

// No Kafka here: a KafkaContext is [message, partition, topic, consumer, heartbeat, producer].
function preparar(offset: string, falla = false) {
  const consumidor = { commitOffsets: vi.fn(async () => {}) };
  const almacen = new Almacen();
  if (falla) {
    almacen.guardar = async () => {
      throw new Error('disco lleno');
    };
  }
  const contexto = new KafkaContext([{ offset, key: null, value: null, headers: {} } as any, 2, 'pedidos.nuevos', consumidor as any, async () => {}, {} as any]);
  return { consumidor, almacen, contexto, controlador: new IngresoController(almacen) };
}

describe('micro-kafka-commit', () => {
  it('confirma el offset siguiente al del mensaje, después de guardar', async () => {
    const { consumidor, almacen, contexto, controlador } = preparar('41');
    await controlador.ingresar('pedido-7', contexto);
    expect(almacen.guardados, 'El pedido debería guardarse.').toEqual(['pedido-7']);
    expect(consumidor.commitOffsets, 'Debes confirmar con consumer.commitOffsets: el offset siguiente (41 + 1), como texto.').toHaveBeenCalledExactlyOnceWith([
      { topic: 'pedidos.nuevos', partition: 2, offset: '42' },
    ]);
  });

  it('suma uno aunque el offset sea de varias cifras', async () => {
    const { consumidor, contexto, controlador } = preparar('99');
    await controlador.ingresar('pedido-8', contexto);
    expect(consumidor.commitOffsets).toHaveBeenCalledExactlyOnceWith([{ topic: 'pedidos.nuevos', partition: 2, offset: '100' }]);
  });

  it('si guardar falla, no confirma nada', async () => {
    const { consumidor, contexto, controlador } = preparar('5', true);
    await expect(controlador.ingresar('pedido-9', contexto), 'El error de guardar debe seguir su camino.').rejects.toThrow('disco lleno');
    expect(consumidor.commitOffsets, 'Sin guardar no se confirma: Kafka volverá a entregar el mensaje.').not.toHaveBeenCalled();
  });
});
