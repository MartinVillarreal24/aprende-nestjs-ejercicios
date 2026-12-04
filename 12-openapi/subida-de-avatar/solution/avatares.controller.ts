import { Controller, Post } from '@nestjs/common';
import { ApiBody, ApiConsumes } from '@nestjs/swagger';

@Controller('avatares')
export class AvataresController {
  @Post()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['archivo'],
      properties: {
        archivo: { type: 'string', format: 'binary' },
        descripcion: { type: 'string' },
      },
    },
  })
  subir() {
    return { guardado: true };
  }
}
