import { Catch, type ArgumentsHost, type ExceptionFilter } from '@nestjs/common';
import type { Response } from 'express';
import { AiModelError } from '@nestjs/ai';

// When every attempt with the model fails, it responds 503 with the body
// { "message": "El asistente no está disponible. Inténtalo en unos minutos." }
// Without a filter, Nest would respond 500.
@Catch(AiModelError)
export class IaNoDisponibleFilter implements ExceptionFilter {
  catch(error: AiModelError, host: ArgumentsHost) {
    const respuesta = host.switchToHttp().getResponse<Response>();
    respuesta.status(503).json({ message: 'El asistente no está disponible. Inténtalo en unos minutos.' });
  }
}
