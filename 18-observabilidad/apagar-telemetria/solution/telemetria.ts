import { Inject, Injectable, Module, type OnApplicationShutdown } from '@nestjs/common';

export const OTEL_SDK = Symbol('OTEL_SDK');

// Lo único que necesitamos del NodeSDK de OpenTelemetry.
export interface SdkDeTelemetria {
  shutdown(): Promise<void>;
}

// shutdown() envía el último lote de tramos pendiente. Debe ejecutarse cuando
// Nest YA ha terminado de apagar la aplicación: antes, los tramos que generan
// los hooks de cierre de otros proveedores se perderían.
@Injectable()
export class ApagadoDeTelemetria implements OnApplicationShutdown {
  constructor(@Inject(OTEL_SDK) private readonly sdk: SdkDeTelemetria) {}

  async onApplicationShutdown() {
    await this.sdk.shutdown();
  }
}

// En una aplicación real aquí vive el NodeSDK; este es un sustituto que no hace nada.
const sdkVacio: SdkDeTelemetria = { shutdown: async () => {} };

@Module({ providers: [{ provide: OTEL_SDK, useValue: sdkVacio }, ApagadoDeTelemetria] })
export class TelemetriaModule {}
