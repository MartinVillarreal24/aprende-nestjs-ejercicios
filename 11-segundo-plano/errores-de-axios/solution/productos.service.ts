import { HttpService } from '@nestjs/axios';
import { BadGatewayException, Injectable, NotFoundException } from '@nestjs/common';
import { AxiosError } from 'axios';
import { catchError, firstValueFrom } from 'rxjs';

export interface Producto {
  id: number;
  nombre: string;
}

@Injectable()
export class ProductosService {
  constructor(private readonly http: HttpService) {}

  // Requests GET /productos/<id>. If the external service fails:
  //   - a 404 response -> throws NotFoundException (message: `Producto <id> no existe`)
  //   - any other failure (another status or no response) -> BadGatewayException
  async obtener(id: number): Promise<Producto> {
    const respuesta = await firstValueFrom(
      this.http.get<Producto>(`/productos/${id}`).pipe(
        catchError((error: AxiosError) => {
          if (error.response?.status === 404) {
            throw new NotFoundException(`Producto ${id} no existe`);
          }
          throw new BadGatewayException();
        }),
      ),
    );
    return respuesta.data;
  }
}
