import { Injectable } from '@nestjs/common';
import { HttpClient } from '@nestjs/http-client';

export interface Cotizacion {
  moneda: string;
  valor: number;
}

@Injectable()
export class CotizacionesService {
  // El módulo registra este cliente con una baseUrl: usa rutas relativas.
  constructor(private readonly http: HttpClient) {}

  // TODO: pide GET /cotizaciones/:moneda?base=<base> y devuelve el cuerpo ya
  // convertido a Cotizacion. Pasa la moneda con la opción `params` (rellena el
  // `:moneda` de la ruta) y la base con `query`.
  async obtener(moneda: string, base: string): Promise<Cotizacion> {
    throw new Error('Sin implementar');
  }

  // TODO: envía POST /alertas con el cuerpo JSON { moneda, umbral } (opción
  // `json`) y devuelve el id que responde el servidor.
  async crearAlerta(moneda: string, umbral: number): Promise<number> {
    throw new Error('Sin implementar');
  }
}
