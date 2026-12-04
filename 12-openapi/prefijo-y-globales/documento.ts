import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function crearDocumento(app: INestApplication) {
  const config = new DocumentBuilder().setTitle('Tienda').setVersion('1.0').build();
  return SwaggerModule.createDocument(app, config);
}
