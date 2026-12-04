import type { ObserveOptions } from '@nestjs/observe';

export function opcionesDeObserve(env: Record<string, string | undefined>): ObserveOptions {
  // TODO: construye las opciones de ObserveModule.forRoot a partir de `env`:
  //  - enabled: solo cuando NODE_ENV es 'production'.
  //  - appKey y appSecret: OBSERVE_APP_KEY y OBSERVE_APP_SECRET ('' si faltan).
  //  - serviceId: 'tienda-api'.
  //  - serviceVersion: el valor de GIT_SHA (sin inventar nada si falta).
  //  - tracesSampleRate: OBSERVE_SAMPLE_RATE como número, entre 0 y 1 (1 si falta).
  //  - redaction: { keys: ['cardNumber', 'nationalId'] }.
  return { serviceId: 'tienda-api' };
}
