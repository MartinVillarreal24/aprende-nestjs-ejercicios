import { HttpClientModule } from '@nestjs/http-client';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { CotizacionesService } from './cotizaciones.service.js';

interface Llamada {
  metodo: string;
  url: string;
  cuerpo: string | null;
  tipo: string | null;
}

describe('cliente-de-cotizaciones', () => {
  let servicio: CotizacionesService;
  let llamadas: Llamada[];

  beforeEach(async () => {
    llamadas = [];
    // Fake fetch: no request goes out to the network.
    const fetchFalso = async (url: string | URL | Request, init?: RequestInit) => {
      llamadas.push({
        metodo: init?.method ?? 'GET',
        url: String(url),
        cuerpo: typeof init?.body === 'string' ? init.body : null,
        tipo: new Headers(init?.headers).get('content-type'),
      });
      return String(url).includes('/alertas')
        ? Response.json({ id: 77 }, { status: 201 })
        : Response.json({ moneda: 'usd', valor: 1.08 });
    };
    const moduleRef = await Test.createTestingModule({
      imports: [HttpClientModule.register({ baseUrl: 'https://api.ejemplo.test', fetch: fetchFalso as typeof fetch })],
      providers: [CotizacionesService],
    }).compile();
    servicio = moduleRef.get(CotizacionesService);
  });

  it('obtener() pide la ruta con la moneda y la base', async () => {
    const cotizacion = await servicio.obtener('usd', 'eur');

    expect(llamadas, 'obtener() debería hacer una sola petición.').toHaveLength(1);
    expect(llamadas[0]?.metodo, 'obtener() debería usar GET.').toBe('GET');
    expect(llamadas[0]?.url, 'La URL debería ser https://api.ejemplo.test/cotizaciones/usd?base=eur (moneda en `params`, base en `query`).').toBe(
      'https://api.ejemplo.test/cotizaciones/usd?base=eur',
    );
    expect(cotizacion, 'obtener() debería devolver el cuerpo de la respuesta (response.data).').toEqual({ moneda: 'usd', valor: 1.08 });
  });

  it('crearAlerta() envía un POST con JSON y devuelve el id', async () => {
    const id = await servicio.crearAlerta('usd', 1.1);

    expect(llamadas[0]?.metodo, 'crearAlerta() debería usar POST.').toBe('POST');
    expect(llamadas[0]?.url, 'La URL debería ser https://api.ejemplo.test/alertas.').toBe('https://api.ejemplo.test/alertas');
    expect(llamadas[0]?.cuerpo, 'El cuerpo debería ser el JSON { "moneda": "usd", "umbral": 1.1 } (opción `json`).').toBe('{"moneda":"usd","umbral":1.1}');
    expect(llamadas[0]?.tipo, 'La opción `json` debería fijar la cabecera content-type: application/json.').toContain('application/json');
    expect(id, 'crearAlerta() debería devolver el id de la respuesta (77).').toBe(77);
  });
});
