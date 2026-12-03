import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import type { Response } from 'express';

// Exercise: catch every exception, not only HttpException
@Catch(HttpException)
export class TodoFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const estado = exception.getStatus() ?? HttpStatus.INTERNAL_SERVER_ERROR;

    res.status(estado).json({ estado, mensaje: exception.message });
  }
}
