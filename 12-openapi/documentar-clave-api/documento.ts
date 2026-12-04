import { DocumentBuilder } from '@nestjs/swagger';

export function crearConfiguracion() {
  return new DocumentBuilder().setTitle('Informes').setVersion('1.0').build();
}
