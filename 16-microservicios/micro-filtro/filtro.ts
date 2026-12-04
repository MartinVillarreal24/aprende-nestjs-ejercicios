import { ArgumentsHost, Catch, Controller, ExceptionFilter, UseFilters } from '@nestjs/common';
import { MessagePattern, RpcException } from '@nestjs/microservices';
import { Observable, throwError } from 'rxjs';

/**
 * Turns every failure into an object { codigo, mensaje } for the caller.
 * TODO:
 *  - RpcException('texto')        -> { codigo: 'ERROR', mensaje: 'texto' }
 *  - RpcException({ codigo, ... }) -> { codigo: that codigo, mensaje: that mensaje }
 *  - any other exception           -> { codigo: 'INTERNO', mensaje: 'Algo salió mal' } (never leak its message)
 */
@Catch()
export class ErroresFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): Observable<unknown> {
    return throwError(() => ({ codigo: 'SIN_HACER', mensaje: '' }));
  }
}

@Controller()
@UseFilters(ErroresFilter)
export class DemoController {
  @MessagePattern('texto')
  texto(): never {
    throw new RpcException('Credenciales inválidas');
  }

  @MessagePattern('objeto')
  objeto(): never {
    throw new RpcException({ codigo: 'SIN_STOCK', mensaje: 'No quedan unidades' });
  }

  @MessagePattern('roto')
  roto(): never {
    throw new Error('la conexión a la base de datos se cayó en 10.0.0.5');
  }
}
