import { Injectable } from '@nestjs/common';
import { HttpClient, toHttpException } from '@nestjs/http-client';

export interface Producto {
  id: number;
  nombre: string;
}

@Injectable()
export class ProductosService {
  constructor(private readonly http: HttpClient) {}

  async obtener(id: number): Promise<Producto> {
    try {
      const respuesta = await this.http.get<Producto>('/productos/:id', { params: { id } });
      return respuesta.data;
    } catch (error) {
      throw toHttpException(error, { forward: [404] });
    }
  }
}
