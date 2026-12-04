import { Injectable } from '@nestjs/common';
import { AiService } from '@nestjs/ai';
import { cosineSimilarity } from 'ai';

export interface Entrada {
  texto: string;
  vector: number[];
}

@Injectable()
export class BuscadorService {
  constructor(private readonly ai: AiService) {}

  // Devuelve los `cuantos` textos del índice más parecidos a la consulta:
  //  1. convierte la consulta en un vector con embed()
  //  2. mide su parecido con cada entrada con cosineSimilarity()
  //  3. ordena de más a menos parecido y devuelve los textos
  async buscar(consulta: string, indice: Entrada[], cuantos: number): Promise<string[]> {
    // TODO
    return [];
  }
}
