import { type ArgumentMetadata, BadRequestException, Injectable, type PipeTransform } from '@nestjs/common';

@Injectable()
export class CodigoPipe implements PipeTransform<string, string> {
  transform(valor: string, metadata: ArgumentMetadata): string {
    if (!/^[a-z]{3}$/i.test(valor)) {
      throw new BadRequestException(`${metadata.data} debe tener exactamente tres letras`);
    }
    return valor.toUpperCase();
  }
}
