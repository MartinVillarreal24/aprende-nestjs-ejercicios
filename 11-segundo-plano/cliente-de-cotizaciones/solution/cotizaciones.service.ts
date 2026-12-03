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

  async obtener(moneda: string, base: string): Promise<Cotizacion> {
    const respuesta = await this.http.get<Cotizacion>('/cotizaciones/:moneda', {
      params: { moneda },
      query: { base },
    });
    return respuesta.data;
  }

  async crearAlerta(moneda: string, umbral: number): Promise<number> {
    const respuesta = await this.http.post<{ id: number }>('/alertas', { json: { moneda, umbral } });
    return respuesta.data.id;
  }
}
