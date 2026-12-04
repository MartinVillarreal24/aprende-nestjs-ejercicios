import { Inject, Injectable, Module, type OnApplicationShutdown } from '@nestjs/common';

export const OTEL_SDK = Symbol('OTEL_SDK');

// The only thing we need from OpenTelemetry's NodeSDK.
export interface SdkDeTelemetria {
  shutdown(): Promise<void>;
}

// shutdown() sends the last pending batch of spans. It must run once
// Nest HAS ALREADY finished shutting down the application: earlier, the spans produced by
// the shutdown hooks of other providers would be lost.
@Injectable()
export class ApagadoDeTelemetria implements OnApplicationShutdown {
  constructor(@Inject(OTEL_SDK) private readonly sdk: SdkDeTelemetria) {}

  async onApplicationShutdown() {
    await this.sdk.shutdown();
  }
}

// In a real application the NodeSDK lives here; this is a stand-in that does nothing.
const sdkVacio: SdkDeTelemetria = { shutdown: async () => {} };

@Module({ providers: [{ provide: OTEL_SDK, useValue: sdkVacio }, ApagadoDeTelemetria] })
export class TelemetriaModule {}
