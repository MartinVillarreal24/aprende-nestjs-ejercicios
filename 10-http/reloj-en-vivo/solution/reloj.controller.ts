import { Controller, MessageEvent, Sse } from '@nestjs/common';
import { Observable, interval, map, take } from 'rxjs';

// Exercise: `GET /reloj` is a Server-Sent Events stream. Every 20 ms it emits an event of type
// `tick` whose data is `{ n }`, counting from 0. After 3 events the stream ends.
@Controller()
export class RelojController {
  @Sse('reloj')
  reloj(): Observable<MessageEvent> {
    return interval(20).pipe(
      take(3),
      map((n) => ({ type: 'tick', data: { n } })),
    );
  }
}
