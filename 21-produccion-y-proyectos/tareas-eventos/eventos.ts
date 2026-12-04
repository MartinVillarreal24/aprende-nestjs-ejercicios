import { Injectable } from '@nestjs/common';
import { Subject, type Observable } from 'rxjs';

export interface TaskEvent {
  projectId: number;
  type: 'task.created' | 'task.updated';
  task: unknown;
}

export interface SseMessage {
  type: string;
  data: unknown;
}

// In-process only: with several copies of the app, each one sees its own events.
@Injectable()
export class TaskEvents {
  private readonly events = new Subject<TaskEvent>();

  emit(event: TaskEvent) {
    this.events.next(event);
  }

  // Exercise: the stream of one project, ready for Nest's @Sse():
  // - only the events of `projectId` (a member of project 2 never sees project 1);
  // - each one as { type, data } where `type` is the event's type and `data` is its task;
  // - it must not complete by itself.
  forProject(projectId: number): Observable<SseMessage> {
    throw new Error('Pendiente: implementa forProject()');
  }
}
