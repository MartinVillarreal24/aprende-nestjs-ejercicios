import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';

@Injectable()
export class CotizacionesService {
  constructor(private readonly http: HttpService) {}

  // `this.http.get(...)` devuelve un Observable, no una promesa, y la
  // petición solo se envía al suscribirse.
  //
  // TODO: pide GET /cotizacion/<moneda>, convierte el observable en promesa
  // y devuelve el campo `valor` del cuerpo de la respuesta (`data`).
  async obtener(moneda: string): Promise<number> {
    throw new Error('Sin implementar');
  }

  // TODO: igual que obtener(), pero devuelve la suma de los valores de las
  // dos monedas. Las dos peticiones deben lanzarse a la vez, no una tras otra.
  async sumar(a: string, b: string): Promise<number> {
    throw new Error('Sin implementar');
  }
}
