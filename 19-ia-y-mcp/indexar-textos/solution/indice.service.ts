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
    const { embeddings } = await this.ai.embedMany({ values: textos, label: 'indexar' });
    return textos.map((texto, i) => ({ texto, vector: embeddings[i] as number[] }));
  }
}
