import { Controller, Post } from '@nestjs/common';

// Exercise: `POST /perfil/foto` receives a multipart form with one file in the field `foto`.
// Accept only PNG images of at most 1000 bytes (check the real content, not just the name) and
// answer `{ nombre, tamano }` with the original file name and its size in bytes.
// A missing file, another type or a bigger file must answer 400.
@Controller('perfil')
export class PerfilController {
  @Post('foto')
  subirFoto(): { nombre: string; tamano: number } {
    return { nombre: '', tamano: 0 };
  }
}
