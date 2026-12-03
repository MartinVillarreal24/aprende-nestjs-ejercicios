import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';

export interface DatosInforme {
  titulo: string;
  paginas: number;
}

const REINTENTOS = {
  attempts: 3,
  backoff: { type: 'exponential', delay: 500 },
  removeOnComplete: 100,
};

@Injectable()
export class InformesService {
  constructor(@InjectQueue('informes') private readonly cola: Queue<DatosInforme>) {}

  async encolar(datos: DatosInforme) {
    const job = await this.cola.add('generar', datos, REINTENTOS);
    return { id: job.id };
  }

  async encolarUrgente(datos: DatosInforme) {
    const job = await this.cola.add('generar', datos, { ...REINTENTOS, priority: 1 });
    return { id: job.id };
  }

  async encolarUnico(datos: DatosInforme) {
    const job = await this.cola.add('generar', datos, { ...REINTENTOS, jobId: `informe-${datos.titulo}` });
    return { id: job.id };
  }
}
