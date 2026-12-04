import type { AiModuleRootOptions } from '@nestjs/ai';
import type { LanguageModel } from 'ai';

// Configura dos modelos con nombre:
//  - `default`: el principal. Si falla, se prueba el modelo `respaldo`.
//  - `respaldo`: el modelo de reserva.
// Cada modelo se reintenta hasta 2 veces (sin espera entre intentos) antes de pasar al siguiente.
export function opcionesIa(principal: LanguageModel, respaldo: LanguageModel): AiModuleRootOptions {
  return {
    models: {
      default: { model: principal, fallback: 'respaldo' },
      respaldo,
    },
    defaults: { retry: { attempts: 2, backoff: { delay: 0 } } },
  };
}
