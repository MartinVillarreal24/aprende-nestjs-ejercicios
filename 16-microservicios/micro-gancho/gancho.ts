import { type INestMicroservice, Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { AsyncLocalStorage } from 'node:async_hooks';
import { Observable } from 'rxjs';

export const als = new AsyncLocalStorage<{ id: number }>();

/**
 * Registers a pre-request hook that gives every message its own store { id }, with ids 1, 2, 3...
 * in order of arrival, so everything that runs for that message (guards, interceptors, the handler)
 * can read it with als.getStore().
 * TODO: use app.registerPreRequestHook((ctx, next) => ...) and als.run(store, ...) around next().
 * Call it before app.listen().
 */
export function instalarGancho(app: INestMicroservice): void {}

@Controller()
export class PeticionController {
  @MessagePattern('mi-id')
  miId(): number | undefined {
    return als.getStore()?.id;
  }
}
