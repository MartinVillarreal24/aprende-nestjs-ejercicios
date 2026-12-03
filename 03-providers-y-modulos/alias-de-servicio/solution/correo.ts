import { Injectable, Module, Provider } from '@nestjs/common';

export const AVISOS = 'AVISOS';

@Injectable()
export class CorreoService {
  readonly enviados: string[] = [];

  enviar(texto: string): void {
    this.enviados.push(texto);
  }
}

// Exercise: AVISOS must be another name for the SAME CorreoService instance
// (not a second copy).
export const avisosAlias: Provider = {
  provide: AVISOS,
  useExisting: CorreoService,
};

@Module({
  providers: [CorreoService, avisosAlias],
})
export class CorreoModule {}
