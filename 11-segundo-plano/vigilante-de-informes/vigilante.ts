import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';

@Processor('informes')
export class InformesVigilante extends WorkerHost {
  terminados: string[] = [];
  fallos: string[] = [];

  async process(job: Job): Promise<string> {
    return `${job.data.titulo}.pdf`;
  }

  // TODO: reacciona al evento 'completed' del trabajador.
  // Anota `<id>: <resultado>` en `terminados` (por ejemplo "7: ventas.pdf").
  alCompletar(job: Job, resultado: string) {}

  // TODO: reacciona al evento 'failed' del trabajador.
  // Anota `<id>: <mensaje del error>` en `fallos`. OJO: BullMQ puede avisar
  // de un fallo sin trabajo (job undefined); en ese caso usa "desconocido" como id.
  alFallar(job: Job | undefined, error: Error) {}
}
