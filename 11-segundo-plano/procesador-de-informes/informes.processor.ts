import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';

export interface DatosInforme {
  titulo: string;
  paginas: number;
}

@Processor('informes')
export class InformesProcessor extends WorkerHost {
  // TODO: procesa el trabajo.
  //  - Si job.name no es 'generar', lanza un Error con el mensaje
  //    `Tipo de trabajo desconocido: <nombre>`.
  //  - Por cada página (1..paginas) llama a job.updateProgress con el
  //    porcentaje completado, redondeado: 3 páginas -> 33, 67, 100.
  //  - Devuelve el nombre del archivo: `<titulo>.pdf`.
  async process(job: Job<DatosInforme, string>): Promise<string> {
    return '';
  }
}
