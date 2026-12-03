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
  before(user: User | null) {
    if (user?.roles.includes('admin')) return true;
  }

  view(user: User | null, note: Note) {
    return note.published || note.authorId === user?.id;
  }

  edit(user: User | null, note: Note) {
    return note.authorId === user?.id;
  }
}
