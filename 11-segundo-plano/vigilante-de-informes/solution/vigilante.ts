import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';

@Processor('informes')
export class InformesVigilante extends WorkerHost {
  terminados: string[] = [];
  fallos: string[] = [];

  async process(job: Job): Promise<string> {
    return `${job.data.titulo}.pdf`;
  }

  @OnWorkerEvent('completed')
  alCompletar(job: Job, resultado: string) {
    this.terminados.push(`${job.id}: ${resultado}`);
  }

  @OnWorkerEvent('failed')
  alFallar(job: Job | undefined, error: Error) {
    this.fallos.push(`${job?.id ?? 'desconocido'}: ${error.message}`);
  }
}
