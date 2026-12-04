import { Transport, type MicroserviceOptions } from '@nestjs/microservices';

/**
 * Options of the TCP service. TODO: when the service is closed, the requests that are still being
 * handled must be allowed to finish (up to 3 seconds) instead of having their connection cut.
 */
export function opciones(puerto: number): MicroserviceOptions {
  return {
    transport: Transport.TCP,
    options: { host: '127.0.0.1', port: puerto },
  };
}
