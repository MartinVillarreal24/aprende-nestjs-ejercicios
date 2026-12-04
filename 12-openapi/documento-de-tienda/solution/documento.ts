import { DocumentBuilder } from '@nestjs/swagger';

// Returns the configuration of the shop's OpenAPI document.
export function crearConfiguracion() {
  return new DocumentBuilder()
    .setTitle('API de la tienda')
    .setDescription('Catálogo y pedidos')
    .setVersion('1.0')
    .addTag('productos', 'Todo sobre los productos')
    .addServer('http://localhost:3000', 'Desarrollo')
    .build();
}
