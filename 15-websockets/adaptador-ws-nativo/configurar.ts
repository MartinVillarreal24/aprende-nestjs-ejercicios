import type { INestApplication } from '@nestjs/common';

// Called by the tests (and by main.ts in a real project) before app.listen().
export function configurar(app: INestApplication): void {
  // TODO: make the application speak native WebSockets instead of socket.io.
  // Install the adapter of @nestjs/platform-ws with app.useWebSocketAdapter(...).
}
