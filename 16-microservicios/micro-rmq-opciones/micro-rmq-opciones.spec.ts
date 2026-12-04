import { Transport } from '@nestjs/microservices';
import { describe, expect, it } from 'vitest';
import { opcionesCliente, opcionesServidor } from './opciones.js';

describe('micro-rmq-opciones', () => {
  const servidor = () => opcionesServidor('pedidos') as { transport: Transport; options: Record<string, any> };
  const cliente = () => opcionesCliente('pedidos') as { transport: Transport; options: Record<string, any> };

  it('el servidor usa RabbitMQ y la cola indicada', () => {
    expect(servidor().transport).toBe(Transport.RMQ);
    expect(servidor().options.queue, 'La cola debería ser la que recibe la función.').toBe('pedidos');
  });

  it('el servidor declara una cola durable con cola de mensajes muertos', () => {
    const { queueOptions } = servidor().options;
    expect(queueOptions?.durable, 'La cola debería ser durable para sobrevivir a un reinicio del bróker.').toBe(true);
    expect(queueOptions?.arguments?.['x-dead-letter-exchange'], 'Falta el intercambio de mensajes muertos: x-dead-letter-exchange.').toBe('pedidos.muertos');
  });

  it('el servidor confirma a mano, limita los mensajes en vuelo y rechaza los fallidos', () => {
    const { options } = servidor();
    expect(options.noAck, 'Para confirmar a mano, noAck debe ser false.').toBe(false);
    expect(options.prefetchCount, 'Como mucho 10 mensajes sin confirmar a la vez.').toBe(10);
    expect(options.nackOnInternalError, 'Los mensajes cuyo manejador falla deben rechazarse sin reencolar.').toBe(true);
    expect(options.gracefulShutdown, 'Activa el apagado ordenado.').toBe(true);
  });

  it('el cliente declara la misma cola pero NO confirma a mano', () => {
    const { options } = cliente();
    expect(options.queue).toBe('pedidos');
    expect(options.queueOptions, 'El cliente debe declarar la cola con las mismas opciones que el servidor, o RabbitMQ rechazará la declaración.').toEqual({
      durable: true,
      arguments: { 'x-dead-letter-exchange': 'pedidos.muertos' },
    });
    expect(options.noAck, 'El cliente consume respuestas con direct reply-to, que no admite confirmaciones: no pongas noAck: false.').not.toBe(false);
  });
});
