import type { LoggerService } from '@nestjs/common';

export interface Entry {
  level: string;
  message: unknown;
  context?: string;
}

// Exercise: a logger that keeps every call in the `entries` list instead of
// printing it. Each method must add an Entry with its level name ("log",
// "warn", "error", "debug", "verbose", "fatal"), the message, and the context.
// Nest passes the context as the LAST extra argument, when it is a string
// (Logger('Pedidos').warn('x') arrives as warn('x', 'Pedidos')).
export class MemoryLogger implements LoggerService {
  readonly entries: Entry[] = [];

  log(message: unknown, ...optionalParams: unknown[]) {}

  error(message: unknown, ...optionalParams: unknown[]) {}

  warn(message: unknown, ...optionalParams: unknown[]) {}

  debug(message: unknown, ...optionalParams: unknown[]) {}

  verbose(message: unknown, ...optionalParams: unknown[]) {}

  fatal(message: unknown, ...optionalParams: unknown[]) {}
}
