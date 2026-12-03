import { StandardSchemaValidationPipe, type INestApplication } from '@nestjs/common';

export function configurarApp(app: INestApplication): void {
  app.useGlobalPipes(new StandardSchemaValidationPipe());
}
