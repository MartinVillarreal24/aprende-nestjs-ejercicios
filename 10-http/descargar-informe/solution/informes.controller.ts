import { Controller, Get, NotFoundException, Param, StreamableFile } from '@nestjs/common';

const INFORMES: Record<string, string> = {
  ventas: 'mes,total\nenero,100\nfebrero,120\n',
  gastos: 'mes,total\nenero,40\nfebrero,55\n',
};

// Exercise: `GET /informes/:nombre` sends the report as a file download:
// - the body is the CSV text of INFORMES[nombre],
// - `Content-Type: text/csv`,
// - `Content-Disposition: attachment; filename="<nombre>.csv"`,
// - `Content-Length` with the exact size in bytes.
// An unknown name answers 404. Do it with StreamableFile, not by returning the string.
@Controller('informes')
export class InformesController {
  @Get(':nombre')
  descargar(@Param('nombre') nombre: string): StreamableFile {
    const csv = INFORMES[nombre];
    if (csv === undefined) {
      throw new NotFoundException('Informe desconocido');
    }
    const bytes = Buffer.from(csv, 'utf8');
    return new StreamableFile(bytes, {
      type: 'text/csv',
      disposition: `attachment; filename="${nombre}.csv"`,
      length: bytes.length,
    });
  }
}
