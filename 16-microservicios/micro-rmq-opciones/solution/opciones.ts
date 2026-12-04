import { Transport, type RmqOptions } from '@nestjs/microservices';

const URLS = ['amqp://localhost:5672'];

const queueOptions = {
  durable: true,
  arguments: { 'x-dead-letter-exchange': 'pedidos.muertos' },
};

/**
 * Options of the service that consumes the queue: durable queue, manual acknowledgement,
 * at most 10 unacknowledged messages, failed messages rejected without requeue,
 * dead-lettered to 'pedidos.muertos', and graceful shutdown.
 */
export function opcionesServidor(cola: string): RmqOptions {
  return {
    transport: Transport.RMQ,
    options: {
      urls: URLS,
      queue: cola,
      queueOptions,
      noAck: false,
      prefetchCount: 10,
      nackOnInternalError: true,
      gracefulShutdown: true,
    },
  };
}

/**
 * Options of a client that sends to that queue. It declares the same durable queue
 * (and the same dead-letter argument), but does NOT use manual acknowledgement:
 * the client consumes replies from RabbitMQ's direct reply-to, which cannot be acknowledged.
 */
export function opcionesCliente(cola: string): RmqOptions {
  return {
    transport: Transport.RMQ,
    options: { urls: URLS, queue: cola, queueOptions },
  };
}
