import { ClientTCP } from '@nestjs/microservices';

/**
 * A TCP client whose callers always get a real Error when something fails, instead of the plain
 * object { status, message } (or whatever the service sent).
 * Overrides serializeError(err): a new Error whose message is err.message when
 * err is an object with a message, or String(err) otherwise.
 */
export class ClienteConErrores extends ClientTCP {
  protected override serializeError(err: any): Error {
    return new Error(typeof err?.message === 'string' ? err.message : String(err));
  }
}
