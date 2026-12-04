import { type ArgumentsHost, type ExceptionFilter } from '@nestjs/common';
import type { Response } from 'express';
import { AiModelError } from '@nestjs/ai';

// Cuando todos los intentos con el modelo fallan, responde 503 con el cuerpo
// { "message": "El asistente no está disponible. Inténtalo en unos minutos." }
// Sin filtro, Nest respondería 500.
export class IaNoDisponibleFilter implements ExceptionFilter {
  catch(error: AiModelError, host: ArgumentsHost) {
    // TODO: decora la clase para que capture AiModelError y responde 503.
  }
}
