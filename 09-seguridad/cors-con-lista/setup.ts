import type { INestApplication } from '@nestjs/common';

export const ALLOWED_ORIGINS = ['http://localhost:5173', 'https://app.ejemplo.com'];

export function configureApp(app: INestApplication) {
  // TODO: enable CORS only for ALLOWED_ORIGINS, allow cookies and credentials,
  // accept only GET, POST and PATCH, and let browsers cache the preflight for 10 minutes.
}
