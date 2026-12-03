import { ConsoleLogger } from '@nestjs/common';

// Exercise: build the logger for production.
// - one JSON object per line
// - only the levels log, warn, error and fatal (no debug, no verbose)
// - the value of any property called "password" is masked
export function crearLogger(): ConsoleLogger {
  return new ConsoleLogger();
}
