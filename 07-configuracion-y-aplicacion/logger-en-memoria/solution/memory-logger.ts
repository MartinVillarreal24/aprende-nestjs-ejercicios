import type { LoggerService } from '@nestjs/common';

export interface Entry {
  level: string;
  message: unknown;
  context?: string;
}

export class MemoryLogger implements LoggerService {
  readonly entries: Entry[] = [];

  log(message: unknown, ...optionalParams: unknown[]) {
    this.guardar('log', message, optionalParams);
  }

  error(message: unknown, ...optionalParams: unknown[]) {
    this.guardar('error', message, optionalParams);
  }

  warn(message: unknown, ...optionalParams: unknown[]) {
    this.guardar('warn', message, optionalParams);
  }

  debug(message: unknown, ...optionalParams: unknown[]) {
    this.guardar('debug', message, optionalParams);
  }

  verbose(message: unknown, ...optionalParams: unknown[]) {
    this.guardar('verbose', message, optionalParams);
  }

  fatal(message: unknown, ...optionalParams: unknown[]) {
    this.guardar('fatal', message, optionalParams);
  }

  private guardar(level: string, message: unknown, optionalParams: unknown[]) {
    const ultimo = optionalParams.at(-1);
    const context = typeof ultimo === 'string' ? ultimo : undefined;
    this.entries.push({ level, message, context });
  }
}
