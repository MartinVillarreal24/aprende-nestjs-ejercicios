import type { AiModuleRootOptions } from '@nestjs/ai';
import type { LanguageModel } from 'ai';

// Configures two named models:
//  - `default`: the main one. If it fails, the `respaldo` model is tried.
//  - `respaldo`: the fallback model.
// Each model is retried up to 2 times (with no wait between attempts) before moving on to the next.
export function opcionesIa(principal: LanguageModel, respaldo: LanguageModel): AiModuleRootOptions {
  return {
    models: {
      default: { model: principal, fallback: 'respaldo' },
      respaldo,
    },
    defaults: { retry: { attempts: 2, backoff: { delay: 0 } } },
  };
}
