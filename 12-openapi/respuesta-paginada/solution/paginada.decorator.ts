import { applyDecorators, type Type } from '@nestjs/common';
import { ApiExtraModels, ApiOkResponse, ApiProperty, getSchemaPath } from '@nestjs/swagger';

export class Pagina {
  @ApiProperty()
  total: number;
}

// Documenta una respuesta 200 con forma { total, resultados: modelo[] }.
export function ApiPaginada<T>(modelo: Type<T>) {
  return applyDecorators(
    ApiExtraModels(Pagina, modelo),
    ApiOkResponse({
      schema: {
        allOf: [
          { $ref: getSchemaPath(Pagina) },
          { properties: { resultados: { type: 'array', items: { $ref: getSchemaPath(modelo) } } } },
        ],
      },
    }),
  );
}
