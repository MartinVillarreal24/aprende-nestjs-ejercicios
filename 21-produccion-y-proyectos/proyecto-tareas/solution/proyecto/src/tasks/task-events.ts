import { Injectable } from '@nestjs/common';
import { Subject, filter, map, type Observable } from 'rxjs';

export interface TaskEvent {
  projectId: number;
  type: 'task.created' | 'task.updated';
  task: unknown;
}

// In-process only: with several copies of the app, each one only sees its own events.
@Injectable()
export class TaskEvents {
  private readonly events = new Subject<TaskEvent>();

  emit(event: TaskEvent) {
    this.events.next(event);
  }

  forProject(projectId: number): Observable<{ type: string; data: unknown }> {
    return this.events.pipe(
      filter((event) => event.projectId === projectId),
      map((event) => ({ type: event.type, data: event.task })),
    );
  }
}
