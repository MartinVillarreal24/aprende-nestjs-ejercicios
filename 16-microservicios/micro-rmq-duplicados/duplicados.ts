import { Injectable } from '@nestjs/common';

/**
 * RabbitMQ delivers at least once, so the same event can arrive twice, even at the same time.
 * `procesar(id, trabajo)` must run `trabajo` ONCE per id:
 *  - a second call with the same id (while the first is still running, or after it finished) does not run it again
 *    and resolves with `false`; the call that ran it resolves with `true`
 *  - if `trabajo` fails, the id is forgotten, so a later delivery can try again (the error reaches the caller)
 * TODO: the check and the mark must happen before any await, or two simultaneous deliveries both pass.
 */
@Injectable()
export class ProcesadorUnico {
  async procesar(id: string, trabajo: () => Promise<void>): Promise<boolean> {
    await trabajo();
    return true;
  }
}
