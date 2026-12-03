import { Injectable } from '@nestjs/common';

@Injectable()
export class AvisosService {
  programar(aviso: () => void, retrasoMs: number): void {
    setTimeout(aviso, retrasoMs + 1);
  }

  anunciar(texto: string): void {
    console.log(`[aviso] ${texto}`);
  }
}
