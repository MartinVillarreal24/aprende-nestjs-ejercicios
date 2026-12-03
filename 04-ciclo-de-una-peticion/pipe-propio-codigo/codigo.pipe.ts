import { type ArgumentMetadata, BadRequestException, Injectable, type PipeTransform } from '@nestjs/common';

@Injectable()
export class CodigoPipe implements PipeTransform<string, string> {
  // Exercise: return the code in capitals; reject (400) anything that is not exactly three letters
  transform(valor: string, metadata: ArgumentMetadata): string {
    return valor;
  }
}
