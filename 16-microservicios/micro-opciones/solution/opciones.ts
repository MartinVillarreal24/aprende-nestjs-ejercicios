import { Transport, type MicroserviceOptions } from '@nestjs/microservices';

/**
 * Options of the TCP service. When the service is closed, the requests that are still being
 * handled can finish (up to 3 seconds) instead of having their connection cut.
 */
export function opciones(puerto: number): MicroserviceOptions {
  return {
    transport: Transport.TCP,
    options: { host: '127.0.0.1', port: puerto, gracefulShutdown: true, gracePeriod: 3000 },
  };
}
