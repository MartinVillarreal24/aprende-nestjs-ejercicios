import { Injectable } from '@nestjs/common';

@Injectable()
export class AvisosService {
  programar(aviso: () => void, retrasoMs: number): void {
    setTimeout(aviso, retrasoMs);
  }

  anunciar(texto: string): void {
    console.log(`[AVISO] ${texto}`);
  }
}
