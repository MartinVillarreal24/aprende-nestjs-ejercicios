import { DocumentBuilder } from '@nestjs/swagger';

export function crearConfiguracion() {
  return new DocumentBuilder().setTitle('Cuenta').setVersion('1.0').build();
}
