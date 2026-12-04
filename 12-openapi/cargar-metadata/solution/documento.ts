import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

// Construye el documento de la tienda. `metadata` es lo que generó la CLI (src/metadata.ts).
export async function crearDocumento(app: INestApplication, metadata: () => Promise<Record<string, any>>) {
  await SwaggerModule.loadPluginMetadata(metadata);
  const config = new DocumentBuilder().setTitle('Tienda').setVersion('1.0').build();
  return SwaggerModule.createDocument(app, config);
}
