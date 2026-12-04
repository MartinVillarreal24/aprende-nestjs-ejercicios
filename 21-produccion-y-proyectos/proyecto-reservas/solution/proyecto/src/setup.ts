import { StandardSchemaValidationPipe, type INestApplication } from '@nestjs/common';

export function configureApp(app: INestApplication) {
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  app.enableShutdownHooks();
}
