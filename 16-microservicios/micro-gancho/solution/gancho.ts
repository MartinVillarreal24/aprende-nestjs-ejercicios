import { type INestMicroservice, Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { AsyncLocalStorage } from 'node:async_hooks';
import { Observable } from 'rxjs';

export const als = new AsyncLocalStorage<{ id: number }>();

/**
 * Registers a pre-request hook that gives every message its own store { id }, with ids 1, 2, 3...
 * in order of arrival, so everything that runs for that message (guards, interceptors, the handler)
 * can read it with als.getStore().
 * Call it before app.listen().
 */
export function instalarGancho(app: INestMicroservice): void {
  let contador = 0;
  app.registerPreRequestHook((_ctx, next) => {
    const id = ++contador;
    return new Observable((subscriber) => {
      als.run({ id }, () => {
        next().subscribe(subscriber);
      });
    });
  });
}

@Controller()
export class PeticionController {
  @MessagePattern('mi-id')
  miId(): number | undefined {
    return als.getStore()?.id;
  }
}
