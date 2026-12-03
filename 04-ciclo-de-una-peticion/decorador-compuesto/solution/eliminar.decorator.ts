import { applyDecorators, Delete, HttpCode } from '@nestjs/common';

export function Eliminar(ruta: string) {
  return applyDecorators(Delete(ruta), HttpCode(204));
}
