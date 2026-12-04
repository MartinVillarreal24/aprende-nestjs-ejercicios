import { Body, Controller, Post } from '@nestjs/common';
import { z } from 'zod';

export const esquemaResena = z.object({
  producto: z.string(),
  estrellas: z.number().int().min(1).max(5),
  comentario: z.string().optional(),
});

export type Resena = z.infer<typeof esquemaResena>;

@Controller('resenas')
export class ResenasController {
  @Post()
  crear(@Body({ schema: esquemaResena }) resena: Resena) {
    return resena;
  }
}
