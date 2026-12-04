import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function crearDocumento(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle('Tienda')
    .setVersion('1.0')
    .addGlobalParameters({ name: 'X-Tenant', in: 'header', required: true, schema: { type: 'string' } })
    .addGlobalResponse({ status: 500, description: 'Error interno' })
    .build();
  return SwaggerModule.createDocument(app, config, { ignoreGlobalPrefix: true });
}
