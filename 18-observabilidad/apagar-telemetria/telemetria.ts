import { Inject, Injectable, Module, type OnModuleDestroy } from '@nestjs/common';

export const OTEL_SDK = Symbol('OTEL_SDK');

// Lo único que necesitamos del NodeSDK de OpenTelemetry.
export interface SdkDeTelemetria {
  shutdown(): Promise<void>;
}

// shutdown() envía el último lote de tramos pendiente. Debe ejecutarse cuando
// Nest YA ha terminado de apagar la aplicación: antes, los tramos que generan
// los hooks de cierre de otros proveedores se perderían.
@Injectable()
export class ApagadoDeTelemetria implements OnModuleDestroy {
  constructor(@Inject(OTEL_SDK) private readonly sdk: SdkDeTelemetria) {}

  // TODO: ¿es este el momento adecuado? Cambia de hook (y de interfaz) para que
  //       shutdown() ocurra cuando la aplicación ya se ha apagado, y espéralo.
  async onModuleDestroy() {
    await this.sdk.shutdown();
  }
}

// En una aplicación real aquí vive el NodeSDK; este es un sustituto que no hace nada.
const sdkVacio: SdkDeTelemetria = { shutdown: async () => {} };

@Module({ providers: [{ provide: OTEL_SDK, useValue: sdkVacio }, ApagadoDeTelemetria] })
export class TelemetriaModule {}
