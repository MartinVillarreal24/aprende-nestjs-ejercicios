import type { ObserveOptions } from '@nestjs/observe';

export function opcionesDeObserve(env: Record<string, string | undefined>): ObserveOptions {
  const tasa = Number(env.OBSERVE_SAMPLE_RATE ?? 1);

  return {
    enabled: env.NODE_ENV === 'production',
    appKey: env.OBSERVE_APP_KEY ?? '',
    appSecret: env.OBSERVE_APP_SECRET ?? '',
    serviceId: 'tienda-api',
    serviceVersion: env.GIT_SHA,
    tracesSampleRate: Math.min(1, Math.max(0, tasa)),
    redaction: { keys: ['cardNumber', 'nationalId'] },
  };
}
