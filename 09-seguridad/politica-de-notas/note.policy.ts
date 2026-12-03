import { Policy, type PolicyBefore } from '@nestjs/authorization';

export interface User {
  id: string;
  roles: string[];
}

export interface Note {
  id: number;
  authorId: string;
  published: boolean;
}

@Policy()
export class NotePolicy implements PolicyBefore<User> {
  // TODO: admins can do anything: return true for them. Return nothing for everybody else.
  before(user: User | null) {}

  // TODO: a published note can be seen by anybody (guests included);
  // a draft only by its author.
  view(user: User | null, note: Note) {
    return true;
  }

  // TODO: only the author edits. A guest never does.
  edit(user: User | null, note: Note) {
    return true;
  }
}
