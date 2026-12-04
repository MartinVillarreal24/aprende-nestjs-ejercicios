import { Inject, Injectable } from '@nestjs/common';
import { TracerService } from '@nestjs/observe';

export const FACTURACION = Symbol('FACTURACION');

export interface Facturacion {
  sincronizar(cuentaId: string): Promise<void>;
}

@Injectable()
export class SincronizadorService {
  constructor(
    @Inject(FACTURACION) private readonly facturacion: Facturacion,
    private readonly tracer: TracerService,
  ) {}

  async sincronizar(cuentaId: string): Promise<{ sincronizada: boolean }> {
    try {
      await this.facturacion.sincronizar(cuentaId);
      return { sincronizada: true };
    } catch (error) {
      await this.tracer.captureError(error as Error, { cuentaId, reintentable: 'true' });
      return { sincronizada: false };
    }
  }
}
