import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class CotizacionesService {
  constructor(private readonly http: HttpService) {}

  // `this.http.get(...)` devuelve un Observable, no una promesa, y la
  // petición solo se envía al suscribirse.
  async obtener(moneda: string): Promise<number> {
    const respuesta = await firstValueFrom(this.http.get<{ valor: number }>(`/cotizacion/${moneda}`));
    return respuesta.data.valor;
  }

  async sumar(a: string, b: string): Promise<number> {
    const [x, y] = await Promise.all([this.obtener(a), this.obtener(b)]);
    return x + y;
  }
}
