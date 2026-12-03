import { type ArgumentsHost, Catch, type ExceptionFilter, NotFoundException } from '@nestjs/common';
import type { Response } from 'express';

@Catch(NotFoundException)
export class NoEncontradoFilter implements ExceptionFilter {
  catch(exception: NotFoundException, host: ArgumentsHost) {
    // Exercise: answer with the status of the exception and the body { encontrado: false, mensaje }
    const res = host.switchToHttp().getResponse<Response>();
    res.status(500).json({});
  }
}
