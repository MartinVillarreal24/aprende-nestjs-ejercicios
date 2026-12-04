import { DocumentBuilder } from '@nestjs/swagger';

export function crearConfiguracion() {
  return new DocumentBuilder().setTitle('Cuenta').setVersion('1.0').addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }, 'jwt').build();
}
