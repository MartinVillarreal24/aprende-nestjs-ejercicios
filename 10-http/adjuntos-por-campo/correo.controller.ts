import { Controller, Post } from '@nestjs/common';

// Exercise: `POST /correo` receives a multipart form with
// - `cuerpo`: at most 1 file (the message),
// - `adjuntos`: at most 2 files,
// - any text fields (e.g. `asunto`).
// Answer `{ asunto, cuerpo, adjuntos }`: the subject, the original name of the message file (or null)
// and the list of original names of the attachments. Any other file field must answer 400.
@Controller('correo')
export class CorreoController {
  @Post()
  enviar(): { asunto: string; cuerpo: string | null; adjuntos: string[] } {
    return { asunto: '', cuerpo: null, adjuntos: [] };
  }
}
