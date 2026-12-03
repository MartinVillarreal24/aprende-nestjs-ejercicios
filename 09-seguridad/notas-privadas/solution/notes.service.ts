import { Injectable, NotFoundException } from '@nestjs/common';

export interface Note {
  id: number;
  ownerId: string;
  text: string;
}

@Injectable()
export class NotesService {
  private readonly notes: Note[] = [];
  private nextId = 1;

  create(ownerId: string, text: string): Note {
    const note = { id: this.nextId++, ownerId, text };
    this.notes.push(note);
    return note;
  }

  list(ownerId: string): Note[] {
    return this.notes.filter((note) => note.ownerId === ownerId);
  }

  findOwned(ownerId: string, id: number): Note {
    const note = this.notes.find((candidate) => candidate.id === id && candidate.ownerId === ownerId);
    if (!note) throw new NotFoundException();
    return note;
  }

  remove(ownerId: string, id: number): void {
    this.notes.splice(this.notes.indexOf(this.findOwned(ownerId, id)), 1);
  }
}
