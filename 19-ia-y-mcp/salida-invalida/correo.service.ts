import { Injectable } from '@nestjs/common';
import { AiService } from '@nestjs/ai';
import { z } from 'zod';

const clasificacionSchema = z.object({
  categoria: z.enum(['envio', 'pago', 'otro']),
  urgente: z.boolean(),
});

export type Clasificacion = z.infer<typeof clasificacionSchema>;

@Injectable()
export class CorreoService {
  constructor(private readonly ai: AiService) {}

  // Si el modelo contesta algo que no cumple el esquema (AiOutputError),
  // devuelve { categoria: 'otro', urgente: false } en lugar de fallar.
  // Cualquier otro error debe seguir propagándose.
  async clasificar(texto: string): Promise<Clasificacion> {
    const resultado = await this.ai.generateObject({
      prompt: texto,
      schema: clasificacionSchema,
    });
    return resultado.object;
  }
}
