import { Injectable } from '@nestjs/common';

// Exercise: add a method listar() that returns the list of tasks.
@Injectable()
export class TareasService {
  listar(): string[] {
    return ['Aprender Nest', 'Generar piezas con la CLI'];
  }
}
