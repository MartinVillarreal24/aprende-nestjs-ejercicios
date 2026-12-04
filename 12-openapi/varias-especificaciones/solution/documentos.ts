import type { INestApplication, Type } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

// Returns two documents: the public one (only the catalog module) and the internal one (only the administration module).
export function crearDocumentos(app: INestApplication, catalogo: Type, admin: Type) {
  const publico = SwaggerModule.createDocument(app, new DocumentBuilder().setTitle('Pública').build(), { include: [catalogo] });
  const interno = SwaggerModule.createDocument(app, new DocumentBuilder().setTitle('Interna').build(), { include: [admin] });
  return { publico, interno };
}
