import { Transport, type RmqOptions } from '@nestjs/microservices';

const URLS = ['amqp://localhost:5672'];

/**
 * Options of the service that consumes the queue.
 * TODO: it must (1) use a durable queue, (2) acknowledge messages by hand (noAck false),
 * (3) take at most 10 unacknowledged messages at a time, (4) reject failed messages without requeue
 * when the handler fails with an internal error, (5) dead-letter to the exchange 'pedidos.muertos'
 * (queue argument 'x-dead-letter-exchange'), and (6) shut down gracefully.
 */
export function opcionesServidor(cola: string): RmqOptions {
  return {
    transport: Transport.RMQ,
    options: { urls: URLS, queue: cola },
  };
}

/**
 * Options of a client that sends to that queue. It must declare the same durable queue
 * (and the same dead-letter argument), but must NOT use manual acknowledgement:
 * the client consumes replies from RabbitMQ's direct reply-to, which cannot be acknowledged.
 */
export function opcionesCliente(cola: string): RmqOptions {
  return {
    transport: Transport.RMQ,
    options: { urls: URLS, queue: cola },
  };
}
