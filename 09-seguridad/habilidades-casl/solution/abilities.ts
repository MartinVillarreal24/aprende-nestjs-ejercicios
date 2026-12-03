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

  if (user.roles.includes('admin')) {
    can('manage', 'all');
  } else {
    can('read', 'Article', { published: true });
    can('update', 'Article', { authorId: user.id });
    if (user.roles.includes('editor')) can('create', 'Article');
  }

  return build();
}
