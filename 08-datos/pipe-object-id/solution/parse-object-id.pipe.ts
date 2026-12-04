import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { isValidObjectId } from 'mongoose';

// A MongoDB id (ObjectId) is 24 hexadecimal characters.
// Exercise: make the pipe return the value if it is a valid id and otherwise throw
// BadRequestException with the message: "<valor>" no es un id válido
@Injectable()
export class ParseObjectIdPipe implements PipeTransform<string, string> {
  transform(valor: string): string {
    if (!isValidObjectId(valor)) {
      throw new BadRequestException(`"${valor}" no es un id válido`);
    }
    return valor;
  }
}
