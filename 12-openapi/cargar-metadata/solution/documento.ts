import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

// Builds the shop's document. `metadata` is what the CLI generated (src/metadata.ts).
export async function crearDocumento(app: INestApplication, metadata: () => Promise<Record<string, any>>) {
  await SwaggerModule.loadPluginMetadata(metadata);
  const config = new DocumentBuilder().setTitle('Tienda').setVersion('1.0').build();
  return SwaggerModule.createDocument(app, config);
}
