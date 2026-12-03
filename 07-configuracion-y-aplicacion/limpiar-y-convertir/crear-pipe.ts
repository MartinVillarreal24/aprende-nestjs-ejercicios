import { ValidationPipe } from '@nestjs/common';

// Exercise: configure the pipe so that
// - properties that have no validation decorator are rejected with a 400
//   (the message says "property <name> should not exist"),
// - the body arrives as an instance of its DTO class, and
// - path parameters typed as number arrive as numbers.
export function crearPipe(): ValidationPipe {
  return new ValidationPipe();
}
