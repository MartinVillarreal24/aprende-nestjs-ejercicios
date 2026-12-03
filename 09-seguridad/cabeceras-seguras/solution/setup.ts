import type { INestApplication } from '@nestjs/common';

export function configureApp(app: INestApplication) {
  app.useSecurityHeaders({
    xFrameOptions: { action: 'deny' },
    strictTransportSecurity: { maxAge: 63072000, preload: true },
    contentSecurityPolicy: {
      directives: { scriptSrc: ["'self'", 'https://cdn.ejemplo.com'] },
    },
    referrerPolicy: { policy: 'same-origin' },
  });
}
