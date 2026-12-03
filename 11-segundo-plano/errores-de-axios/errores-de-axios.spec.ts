import { HttpService } from '@nestjs/axios';
import { BadGatewayException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AxiosError, type AxiosResponse } from 'axios';
import { Observable, of, throwError } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { ProductosService } from './productos.service.js';

async function servicioCon(get: () => Observable<AxiosResponse>) {
  const moduleRef = await Test.createTestingModule({
    providers: [ProductosService, { provide: HttpService, useValue: { get } }],
  }).compile();
  return moduleRef.get(ProductosService);
}

function errorDeAxios(estado?: number) {
  const respuesta = estado ? ({ status: estado, data: {} } as AxiosResponse) : undefined;
  return new AxiosError(estado ? `Request failed with status code ${estado}` : 'timeout of 500ms exceeded', estado ? 'ERR_BAD_REQUEST' : 'ECONNABORTED', undefined, undefined, respuesta);
}

describe('errores-de-axios', () => {
  it('devuelve el producto cuando todo va bien', async () => {
    const servicio = await servicioCon(() => of({ data: { id: 1, nombre: 'Lámpara' } } as AxiosResponse));

    expect(await servicio.obtener(1), 'obtener(1) debería devolver el producto.').toEqual({ id: 1, nombre: 'Lámpara' });
  });

  it('un 404 externo lanza NotFoundException', async () => {
    const servicio = await servicioCon(() => throwError(() => errorDeAxios(404)));

    const promesa = servicio.obtener(9);

    await expect(promesa, 'Un 404 externo debería lanzar NotFoundException.').rejects.toBeInstanceOf(NotFoundException);
    await expect(servicio.obtener(9), 'El mensaje debería ser "Producto 9 no existe".').rejects.toThrow('Producto 9 no existe');
  });

  it('un 500 externo lanza BadGatewayException', async () => {
    const servicio = await servicioCon(() => throwError(() => errorDeAxios(500)));

    await expect(servicio.obtener(1), 'Un 500 externo debería lanzar BadGatewayException.').rejects.toBeInstanceOf(BadGatewayException);
  });

  it('un fallo sin respuesta (tiempo agotado) lanza BadGatewayException', async () => {
    const servicio = await servicioCon(() => throwError(() => errorDeAxios()));

    await expect(servicio.obtener(1), 'Un fallo sin respuesta debería lanzar BadGatewayException.').rejects.toBeInstanceOf(BadGatewayException);
  });
});
