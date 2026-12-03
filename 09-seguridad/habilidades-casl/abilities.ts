import {
  AbilityBuilder,
  createMongoAbility,
  type ForcedSubject,
  type MongoAbility,
} from '@casl/ability';

export interface User {
  id: string;
  roles: string[];
}

export interface Article {
  id: number;
  authorId: string;
  published: boolean;
}

type Actions = 'create' | 'read' | 'update' | 'manage';
type Subjects = 'Article' | (Article & ForcedSubject<'Article'>) | 'all';
export type AppAbility = MongoAbility<[Actions, Subjects]>;

export function createAbilityFor(user: User): AppAbility {
  const { can, build } = new AbilityBuilder<AppAbility>(createMongoAbility);

  // TODO: admins can manage everything ('manage' on 'all').
  // Everybody else: read published articles, and update only the ones whose
  // authorId is their own id. Editors (role 'editor') can also create articles.

  return build();
}
