import type { INestApplication } from '@nestjs/common';

// Exercise: give every route the global prefix 'api', except GET /salud,
// which must keep answering at /salud (health checks cannot move).
export function configurarApp(app: INestApplication): void {
  // Write your code here.
}
