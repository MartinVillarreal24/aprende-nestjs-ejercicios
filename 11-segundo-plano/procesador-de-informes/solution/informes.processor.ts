import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';

export interface DatosInforme {
  titulo: string;
  paginas: number;
}

@Processor('informes')
export class InformesProcessor extends WorkerHost {
  async process(job: Job<DatosInforme, string>): Promise<string> {
    if (job.name !== 'generar') {
      throw new Error(`Tipo de trabajo desconocido: ${job.name}`);
    }
    for (let pagina = 1; pagina <= job.data.paginas; pagina++) {
      await job.updateProgress(Math.round((pagina / job.data.paginas) * 100));
    }
    return `${job.data.titulo}.pdf`;
  }
}
