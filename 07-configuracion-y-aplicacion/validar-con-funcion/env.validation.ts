import { plainToInstance } from 'class-transformer';
import { IsInt, IsString, Max, Min } from 'class-validator';

export class EnvironmentVariables {
  // Exercise 1: add the decorators. PORT is an integer from 1 to 65535 and
  // DATABASE_URL is a non-empty string.
  PORT: number;

  DATABASE_URL: string;
}

// Exercise 2: validate with validateSync. If there are errors, throw an Error
// whose message names each invalid variable. Otherwise return the converted
// instance (PORT must come back as a number).
export function validate(config: Record<string, unknown>) {
  const env = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  return env;
}
