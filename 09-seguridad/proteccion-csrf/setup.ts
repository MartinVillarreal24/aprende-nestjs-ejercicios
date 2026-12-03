import type { INestApplication } from '@nestjs/common';

export function configureApp(app: INestApplication) {
  // TODO: turn on Nest's CSRF protection. The admin panel at https://admin.ejemplo.com
  // is allowed to send state-changing requests, and POST /webhooks/pagos (called by a
  // payment server) must skip the check.
}
