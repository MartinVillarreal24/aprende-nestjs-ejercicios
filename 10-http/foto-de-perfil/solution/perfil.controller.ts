// `Express.Multer.File` comes from @types/multer, which the scaffold's tsconfig does not load by itself.
import type {} from 'multer';
import {
  Controller,
  FileTypeValidator,
  MaxFileSizeValidator,
  ParseFilePipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';

// Exercise: `POST /perfil/foto` receives a multipart form with one file in the field `foto`.
// Accept only PNG images of at most 1000 bytes (check the real content, not just the name) and
// answer `{ nombre, tamano }` with the original file name and its size in bytes.
// A missing file, another type or a bigger file must answer 400.
@Controller('perfil')
export class PerfilController {
  @Post('foto')
  @UseInterceptors(FileInterceptor('foto'))
  subirFoto(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 1000 }),
          new FileTypeValidator({ fileType: 'image/png' }),
        ],
      }),
    )
    foto: Express.Multer.File,
  ): { nombre: string; tamano: number } {
    return { nombre: foto.originalname, tamano: foto.size };
  }
}
