import type { INestApplication, Type } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

// Devuelve dos documentos: el público (solo el módulo del catálogo) y el interno (solo el de administración).
export function crearDocumentos(app: INestApplication, catalogo: Type, admin: Type) {
  const publico = SwaggerModule.createDocument(app, new DocumentBuilder().setTitle('Pública').build());
  const interno = SwaggerModule.createDocument(app, new DocumentBuilder().setTitle('Interna').build());
  return { publico, interno };
}
