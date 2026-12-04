// `Express.Multer.File` comes from @types/multer, which the scaffold's tsconfig does not load by itself.
import type {} from 'multer';
import { Body, Controller, Post, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';

// Exercise: `POST /correo` receives a multipart form with
// - `cuerpo`: at most 1 file (the message),
// - `adjuntos`: at most 2 files,
// - any text fields (e.g. `asunto`).
// Answer `{ asunto, cuerpo, adjuntos }`: the subject, the original name of the message file (or null)
// and the list of original names of the attachments. Any other file field must answer 400.
@Controller('correo')
export class CorreoController {
  @Post()
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'cuerpo', maxCount: 1 },
      { name: 'adjuntos', maxCount: 2 },
    ]),
  )
  enviar(
    @Body('asunto') asunto: string,
    @UploadedFiles() archivos: { cuerpo?: Express.Multer.File[]; adjuntos?: Express.Multer.File[] },
  ): { asunto: string; cuerpo: string | null; adjuntos: string[] } {
    return {
      asunto,
      cuerpo: archivos.cuerpo?.[0]?.originalname ?? null,
      adjuntos: (archivos.adjuntos ?? []).map((f) => f.originalname),
    };
  }
}
