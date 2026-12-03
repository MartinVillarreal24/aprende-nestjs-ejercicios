import { ConsoleLogger } from '@nestjs/common';

export function crearLogger(): ConsoleLogger {
  return new ConsoleLogger({
    json: true,
    logLevels: ['log', 'warn', 'error', 'fatal'],
    redact: ['password'],
  });
}
