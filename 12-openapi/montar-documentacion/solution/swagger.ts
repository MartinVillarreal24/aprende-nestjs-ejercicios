import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

// Monta la interfaz y el documento de la API en `app`.
export function montarDocumentacion(app: INestApplication) {
  const config = new DocumentBuilder().setTitle('API de la tienda').setVersion('1.0').build();
  const documento = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, documento, {
    jsonDocumentUrl: 'docs/openapi.json',
    raw: ['json'],
  });
}
