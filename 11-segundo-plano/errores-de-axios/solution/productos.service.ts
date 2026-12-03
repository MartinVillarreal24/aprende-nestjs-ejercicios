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

  // Pide GET /productos/<id>. Si el servicio externo falla:
  //   - responde 404 -> lanza NotFoundException (mensaje: `Producto <id> no existe`)
  //   - cualquier otro fallo (otro estado o sin respuesta) -> BadGatewayException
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
