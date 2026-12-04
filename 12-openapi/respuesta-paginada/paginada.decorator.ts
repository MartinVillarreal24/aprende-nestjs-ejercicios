import { applyDecorators, type Type } from '@nestjs/common';

export class Pagina {
  total: number;
}

// Documenta una respuesta 200 con forma { total, resultados: modelo[] }.
export function ApiPaginada<T>(modelo: Type<T>) {
  return applyDecorators();
}
