import { Injectable } from '@nestjs/common';
import { HttpClient, toHttpException } from '@nestjs/http-client';

export interface Producto {
  id: number;
  nombre: string;
}

@Injectable()
export class ProductosService {
  constructor(private readonly http: HttpClient) {}

  // Pide GET /productos/:id al servicio externo.
  //
  // Si falla, esta API debe responder así a SUS clientes:
  //   - el producto no existe (404 externo)   -> 404
  //   - el servicio externo falla (5xx...)   -> 502 Bad Gateway
  //   - el servicio externo tarda demasiado  -> 504 Gateway Timeout
  //
  // TODO: captura el error y conviértelo con toHttpException(error, opciones).
  async obtener(id: number): Promise<Producto> {
    const respuesta = await this.http.get<Producto>('/productos/:id', { params: { id } });
    return respuesta.data;
  }
}
