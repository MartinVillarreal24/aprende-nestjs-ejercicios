import { Injectable } from '@nestjs/common';
import { AiService } from '@nestjs/ai';

export interface Entrada {
  texto: string;
  vector: number[];
}

@Injectable()
export class IndiceService {
  constructor(private readonly ai: AiService) {}

  // Turns each text into a vector with a single call to embedMany()
  // and returns the entries in the same order as the texts.
  async indexar(textos: string[]): Promise<Entrada[]> {
    const { embeddings } = await this.ai.embedMany({ values: textos, label: 'indexar' });
    return textos.map((texto, i) => ({ texto, vector: embeddings[i] as number[] }));
  }
}
