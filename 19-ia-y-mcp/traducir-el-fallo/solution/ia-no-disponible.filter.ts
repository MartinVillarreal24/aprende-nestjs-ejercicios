import { Catch, type ArgumentsHost, type ExceptionFilter } from '@nestjs/common';
import type { Response } from 'express';
import { AiModelError } from '@nestjs/ai';

// Cuando todos los intentos con el modelo fallan, responde 503 con el cuerpo
// { "message": "El asistente no está disponible. Inténtalo en unos minutos." }
// Sin filtro, Nest respondería 500.
@Catch(AiModelError)
export class IaNoDisponibleFilter implements ExceptionFilter {
  catch(error: AiModelError, host: ArgumentsHost) {
    const respuesta = host.switchToHttp().getResponse<Response>();
    respuesta.status(503).json({ message: 'El asistente no está disponible. Inténtalo en unos minutos.' });
  }
}
