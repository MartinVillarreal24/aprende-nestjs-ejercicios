import { HttpService } from '@nestjs/axios';
import { Test } from '@nestjs/testing';
import type { AxiosResponse } from 'axios';
import { Observable, delay, of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CotizacionesService } from './cotizaciones.service.js';

const valores: Record<string, number> = { eur: 1.08, usd: 1, gbp: 1.25 };

function respuesta(moneda: string): AxiosResponse {
  return { data: { moneda, valor: valores[moneda] }, status: 200, statusText: 'OK', headers: {}, config: {} as never };
}

describe('cotizaciones-con-axios', () => {
  let servicio: CotizacionesService;
  let peticiones: string[];
  let enVuelo: number;
  let maximoEnVuelo: number;

  beforeEach(async () => {
    peticiones = [];
    enVuelo = 0;
    maximoEnVuelo = 0;
    // HttpService de mentira: get() devuelve un observable que "tarda" 20 ms.
    const falso = {
      get: vi.fn((url: string) =>
        new Observable<AxiosResponse>((suscriptor) => {
          peticiones.push(url);
          enVuelo++;
          maximoEnVuelo = Math.max(maximoEnVuelo, enVuelo);
          const sub = of(respuesta(url.split('/').pop() as string))
            .pipe(delay(20))
            .subscribe({
              next: (valor) => suscriptor.next(valor),
              complete: () => {
                enVuelo--;
                suscriptor.complete();
              },
            });
          return () => sub.unsubscribe();
        }),
      ),
    };
    const moduleRef = await Test.createTestingModule({
      providers: [CotizacionesService, { provide: HttpService, useValue: falso }],
    }).compile();
    servicio = moduleRef.get(CotizacionesService);
  });

  it('obtener() devuelve el valor de la cotización', async () => {
    const valor = await servicio.obtener('eur');

    expect(valor, 'obtener("eur") debería devolver 1.08 (el campo `valor` de data).').toBe(1.08);
    expect(peticiones, 'obtener("eur") debería pedir GET /cotizacion/eur.').toEqual(['/cotizacion/eur']);
  });

  it('sumar() suma las dos cotizaciones', async () => {
    const total = await servicio.sumar('eur', 'gbp');

    expect(total, 'sumar("eur", "gbp") debería devolver 1.08 + 1.25 = 2.33.').toBeCloseTo(2.33, 5);
    expect([...peticiones].sort(), 'sumar() debería pedir las dos monedas.').toEqual(['/cotizacion/eur', '/cotizacion/gbp']);
  });

  it('sumar() lanza las dos peticiones a la vez', async () => {
    await servicio.sumar('eur', 'usd');

    expect(maximoEnVuelo, 'Las dos peticiones deberían estar en vuelo a la vez (usa Promise.all), no una detrás de la otra.').toBe(2);
  });
});
