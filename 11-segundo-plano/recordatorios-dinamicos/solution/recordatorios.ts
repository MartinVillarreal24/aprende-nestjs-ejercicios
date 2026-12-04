import { Injectable } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { CronJob } from 'cron';

@Injectable()
export class RecordatoriosService {
  enviados: string[] = [];

  constructor(private readonly registro: SchedulerRegistry) {}

  // Creates a CronJob with the given pattern, registers it by name in the
  // SchedulerRegistry and starts it. Each run adds the name to `enviados`.
  programar(nombre: string, patron: string) {
    const tarea = CronJob.from({
      cronTime: patron,
      onTick: () => {
        this.enviados.push(nombre);
      },
    });
    this.registro.addCronJob(nombre, tarea);
    tarea.start();
  }

  // Stops the task without deleting it: it could be resumed later.
  pausar(nombre: string) {
    this.registro.getCronJob(nombre).stop();
  }

  // Resumes a paused task.
  reanudar(nombre: string) {
    this.registro.getCronJob(nombre).start();
  }

  // Deletes the task from the registry for good.
  cancelar(nombre: string) {
    this.registro.deleteCronJob(nombre);
  }

  // The names of the tasks that currently exist.
  programadas(): string[] {
    return [...this.registro.getCronJobs().keys()];
  }
}
