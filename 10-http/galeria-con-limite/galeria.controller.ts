import { Controller, Post } from '@nestjs/common';

// Exercise: `POST /galeria` receives up to 3 files in the field `fotos`. Every one must be a PNG
// (check the content). Answer `{ cantidad, nombres }` with how many arrived and their original
// names, in order. A fourth file must be rejected with 400, and so must a file that is not a PNG.
@Controller('galeria')
export class GaleriaController {
  @Post()
  subir(): { cantidad: number; nombres: string[] } {
    return { cantidad: 0, nombres: [] };
  }
}
