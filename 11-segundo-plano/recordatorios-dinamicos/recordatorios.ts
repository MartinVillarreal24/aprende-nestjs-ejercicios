import { Injectable } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { CronJob } from 'cron';

@Injectable()
export class RecordatoriosService {
  enviados: string[] = [];

  constructor(private readonly registro: SchedulerRegistry) {}

  // Crea un CronJob con el patrón recibido, regístralo con su nombre en el
  // SchedulerRegistry y arráncalo. Cada ejecución añade el nombre a `enviados`.
  programar(nombre: string, patron: string) {
    // TODO
  }

  // Detiene la tarea sin borrarla: podría reanudarse después.
  pausar(nombre: string) {
    // TODO
  }

  // Reanuda una tarea pausada.
  reanudar(nombre: string) {
    // TODO
  }

  // Borra la tarea del registro para siempre.
  cancelar(nombre: string) {
    // TODO
  }

  // Los nombres de las tareas que existen ahora mismo.
  programadas(): string[] {
    return [];
  }
}
