import { BadRequestException, type PipeTransform } from '@nestjs/common';

export type Esquema<T> = (valor: unknown) => { valor: T } | { errores: string[] };

export class EsquemaPipe<T> implements PipeTransform<unknown, T> {
  constructor(private readonly esquema: Esquema<T>) {}

  transform(valor: unknown): T {
    // Exercise: run the schema; if it returns errors throw BadRequestException({ message: 'Datos inválidos', errores })
    return valor as T;
  }
}
