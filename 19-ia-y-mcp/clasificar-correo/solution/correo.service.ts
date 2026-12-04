import { Injectable } from '@nestjs/common';
import { AiService } from '@nestjs/ai';
import { z } from 'zod';

// El modelo debe contestar con un objeto de dos campos:
//  - categoria: 'envio', 'pago' o 'otro'
//  - urgente: true o false
export const clasificacionSchema = z.object({
  categoria: z.enum(['envio', 'pago', 'otro']),
  urgente: z.boolean(),
});

export type Clasificacion = z.infer<typeof clasificacionSchema>;

@Injectable()
export class CorreoService {
  constructor(private readonly ai: AiService) {}

  async clasificar(texto: string): Promise<Clasificacion> {
    const resultado = await this.ai.generateObject({
      instructions: 'Clasifica el correo de un cliente.',
      prompt: texto,
      schema: clasificacionSchema,
    });
    return resultado.object;
  }
}
