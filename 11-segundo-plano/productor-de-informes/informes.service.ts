import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';

export interface DatosInforme {
  titulo: string;
  paginas: number;
}

@Injectable()
export class InformesService {
  constructor(@InjectQueue('informes') private readonly cola: Queue<DatosInforme>) {}

  // TODO: añade un trabajo 'generar' con estas opciones:
  //   3 intentos, espera exponencial que empieza en 500 ms, y conserva
  //   solo los últimos 100 trabajos completados.
  async encolar(datos: DatosInforme) {
    const job = await this.cola.add('generar', datos);
    return { id: job.id };
  }

  // TODO: igual que encolar() pero con prioridad 1 (un número menor se atiende antes).
  async encolarUrgente(datos: DatosInforme) {
    const job = await this.cola.add('generar', datos);
    return { id: job.id };
  }

  // TODO: igual que encolar() pero con el identificador fijo `informe-<titulo>`,
  // para que pedir dos veces el mismo informe no cree dos trabajos.
  async encolarUnico(datos: DatosInforme) {
    const job = await this.cola.add('generar', datos);
    return { id: job.id };
  }
}
