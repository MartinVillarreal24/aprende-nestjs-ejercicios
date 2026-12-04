import { Controller, Post } from '@nestjs/common';

@Controller('avatares')
export class AvataresController {
  @Post()
  subir() {
    return { guardado: true };
  }
}
