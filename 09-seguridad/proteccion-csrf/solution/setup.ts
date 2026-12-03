import type { INestApplication } from '@nestjs/common';

export function configureApp(app: INestApplication) {
  app.enableCsrfProtection({
    trustedOrigins: ['https://admin.ejemplo.com'],
    exclude: ['webhooks/pagos'],
  });
}
