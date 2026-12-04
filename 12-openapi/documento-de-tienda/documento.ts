import { DocumentBuilder } from '@nestjs/swagger';

// Devuelve la configuración del documento OpenAPI de la tienda.
export function crearConfiguracion() {
  return new DocumentBuilder().build();
}
