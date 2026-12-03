import { BadRequestException, type PipeTransform } from '@nestjs/common';

export type Esquema<T> = (valor: unknown) => { valor: T } | { errores: string[] };

export class EsquemaPipe<T> implements PipeTransform<unknown, T> {
  constructor(private readonly esquema: Esquema<T>) {}

  transform(valor: unknown): T {
    const resultado = this.esquema(valor);
    if ('errores' in resultado) {
      throw new BadRequestException({ message: 'Datos inválidos', errores: resultado.errores });
    }
    return resultado.valor;
  }
}
