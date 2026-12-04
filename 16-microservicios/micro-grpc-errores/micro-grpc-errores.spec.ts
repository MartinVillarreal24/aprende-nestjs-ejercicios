import type { ArgumentsHost } from '@nestjs/common';
import { GrpcExceptionFilter, GrpcStatus } from '@nestjs/microservices';
import { lastValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { LibrosController } from './libros.js';

// No gRPC server here: what the client would see is what GrpcExceptionFilter makes of the exception.
async function loQueVeElCliente(id: number): Promise<unknown> {
  try {
    return new LibrosController().buscar({ id });
  } catch (excepcion) {
    return lastValueFrom(new GrpcExceptionFilter().catch(excepcion, {} as ArgumentsHost)).catch((error) => error);
  }
}

describe('micro-grpc-errores', () => {
  it('devuelve el libro cuando existe', async () => {
    expect(await loQueVeElCliente(1)).toEqual({ id: 1, titulo: 'Rayuela' });
  });

  it('un libro que no existe da NOT_FOUND con su mensaje', async () => {
    expect(await loQueVeElCliente(99), 'Para un id válido que no está, el cliente debería recibir NOT_FOUND.').toEqual({
      code: GrpcStatus.NOT_FOUND,
      message: 'No existe el libro 99',
    });
  });

  it.each([[0], [-5], [1.5]])('el id %j da INVALID_ARGUMENT', async (id) => {
    const error = (await loQueVeElCliente(id)) as { code: number };
    expect(error?.code, 'Un id que no es un entero positivo es un argumento inválido, no un "no encontrado".').toBe(GrpcStatus.INVALID_ARGUMENT);
  });
});
