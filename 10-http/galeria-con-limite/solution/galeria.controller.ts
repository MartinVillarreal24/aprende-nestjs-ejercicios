// `Express.Multer.File` comes from @types/multer, which the scaffold's tsconfig does not load by itself.
import type {} from 'multer';
import { Controller, FileTypeValidator, ParseFilePipe, Post, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';

// Exercise: `POST /galeria` receives up to 3 files in the field `fotos`. Every one must be a PNG
// (check the content). Answer `{ cantidad, nombres }` with how many arrived and their original
// names, in order. A fourth file must be rejected with 400, and so must a file that is not a PNG.
@Controller('galeria')
export class GaleriaController {
  @Post()
  @UseInterceptors(FilesInterceptor('fotos', 3))
  subir(
    @UploadedFiles(new ParseFilePipe({ validators: [new FileTypeValidator({ fileType: 'image/png' })] }))
    fotos: Express.Multer.File[],
  ): { cantidad: number; nombres: string[] } {
    return { cantidad: fotos.length, nombres: fotos.map((f) => f.originalname) };
  }
}
