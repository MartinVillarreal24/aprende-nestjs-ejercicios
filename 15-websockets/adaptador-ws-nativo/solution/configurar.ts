import type { INestApplication } from '@nestjs/common';
import { WsAdapter } from '@nestjs/platform-ws';

// Called by the tests (and by main.ts in a real project) before app.listen().
export function configurar(app: INestApplication): void {
  app.useWebSocketAdapter(new WsAdapter(app));
}
