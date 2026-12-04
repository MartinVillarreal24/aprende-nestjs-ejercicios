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
    // TODO: si la facturación falla, la aplicación sigue con { sincronizada: false },
    //       pero el error debe quedar visible: captúralo con las etiquetas
    //       { cuentaId, reintentable: 'true' }.
    await this.facturacion.sincronizar(cuentaId);
    return { sincronizada: true };
  }
}
