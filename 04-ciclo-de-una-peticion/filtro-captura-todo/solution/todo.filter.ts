import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import type { Response } from 'express';

@Catch()
export class TodoFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const esHttp = exception instanceof HttpException;
    const estado = esHttp ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const mensaje = esHttp ? exception.message : 'Algo salió mal';

    res.status(estado).json({ estado, mensaje });
  }
}
