import type { INestApplication } from '@nestjs/common';

export const ALLOWED_ORIGINS = ['http://localhost:5173', 'https://app.ejemplo.com'];

export function configureApp(app: INestApplication) {
  app.enableCors({
    origin: ALLOWED_ORIGINS,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH'],
    maxAge: 600,
  });
}
