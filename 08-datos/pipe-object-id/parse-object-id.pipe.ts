import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { isValidObjectId } from 'mongoose';

// Un id de MongoDB (ObjectId) son 24 caracteres hexadecimales.
// Haz que el pipe devuelva el valor si es un id válido y, si no, lance
// BadRequestException con el mensaje: "<valor>" no es un id válido
@Injectable()
export class ParseObjectIdPipe implements PipeTransform<string, string> {
  transform(valor: string): string {
    return valor;
  }
}
