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

  // Returns the `cuantos` texts in the index most similar to the query:
  //  1. turns the query into a vector with embed()
  //  2. measures its similarity to each entry with cosineSimilarity()
  //  3. sorts from most to least similar and returns the texts
  async buscar(consulta: string, indice: Entrada[], cuantos: number): Promise<string[]> {
    const { embedding } = await this.ai.embed({ value: consulta });
    return indice
      .map((entrada) => ({ texto: entrada.texto, parecido: cosineSimilarity(embedding, entrada.vector) }))
      .sort((a, b) => b.parecido - a.parecido)
      .slice(0, cuantos)
      .map((entrada) => entrada.texto);
  }
}
