import { Injectable } from '@nestjs/common';
import { AiOutputError, AiService } from '@nestjs/ai';
import { z } from 'zod';

const clasificacionSchema = z.object({
  categoria: z.enum(['envio', 'pago', 'otro']),
  urgente: z.boolean(),
});

export type Clasificacion = z.infer<typeof clasificacionSchema>;

@Injectable()
export class CorreoService {
  constructor(private readonly ai: AiService) {}

  // If the model answers something that does not satisfy the schema (AiOutputError),
  // it returns { categoria: 'otro', urgente: false } instead of failing.
  // Any other error keeps propagating.
  async clasificar(texto: string): Promise<Clasificacion> {
    try {
      const resultado = await this.ai.generateObject({
        prompt: texto,
        schema: clasificacionSchema,
      });
      return resultado.object;
    } catch (error) {
      if (error instanceof AiOutputError) {
        return { categoria: 'otro', urgente: false };
      }
      throw error;
    }
  }
}
