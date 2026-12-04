import { ClientTCP } from '@nestjs/microservices';

/**
 * A TCP client whose callers always get a real Error when something fails, instead of the plain
 * object { status, message } (or whatever the service sent).
 * TODO: override serializeError(err) so it returns a new Error whose message is err.message when
 * err is an object with a message, or String(err) otherwise.
 */
export class ClienteConErrores extends ClientTCP {}
