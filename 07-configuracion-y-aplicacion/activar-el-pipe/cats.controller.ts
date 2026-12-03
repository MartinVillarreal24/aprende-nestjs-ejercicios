import { Body, Controller, Post } from '@nestjs/common';
import { z } from 'zod';

const createCatSchema = z.object({
  nombre: z.string().min(1),
  edad: z.number().int().min(0),
});

type CreateCat = z.infer<typeof createCatSchema>;

@Controller('cats')
export class CatsController {
  @Post()
  create(@Body({ schema: createCatSchema }) cat: CreateCat) {
    return cat;
  }
}
