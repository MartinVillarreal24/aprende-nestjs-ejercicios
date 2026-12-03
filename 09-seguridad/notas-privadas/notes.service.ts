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

  // TODO: only the notes of this owner.
  list(ownerId: string): Note[] {
    return this.notes;
  }

  // TODO: a note that belongs to someone else answers exactly like one that does not exist.
  findOwned(ownerId: string, id: number): Note {
    const note = this.notes.find((candidate) => candidate.id === id);
    if (!note) throw new NotFoundException();
    return note;
  }

  // TODO: remove only an owned note (same 404 rule).
  remove(ownerId: string, id: number): void {
    const index = this.notes.findIndex((candidate) => candidate.id === id);
    if (index === -1) throw new NotFoundException();
    this.notes.splice(index, 1);
  }
}
