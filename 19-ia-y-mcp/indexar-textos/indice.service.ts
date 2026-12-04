import { Injectable } from '@nestjs/common';
import { AiService } from '@nestjs/ai';

export interface Entrada {
  texto: string;
  vector: number[];
}

@Injectable()
export class IndiceService {
  constructor(private readonly ai: AiService) {}

  // Convierte cada texto en un vector con una sola llamada a embedMany()
  // y devuelve las entradas en el mismo orden que los textos.
  async indexar(textos: string[]): Promise<Entrada[]> {
    // TODO: usa this.ai.embedMany({ values: textos }) y junta cada texto con su vector.
    return [];
  }
}
