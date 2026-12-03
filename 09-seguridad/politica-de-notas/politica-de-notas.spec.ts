import { AuthorizationModule, AuthorizationService } from '@nestjs/authorization';
import { Test } from '@nestjs/testing';
import { beforeAll, describe, expect, it } from 'vitest';
import { NotePolicy, type Note, type User } from './note.policy.js';

describe('politica-de-notas', () => {
  let authz: AuthorizationService;

  const ana: User = { id: '1', roles: ['user'] };
  const luis: User = { id: '2', roles: ['user'] };
  const root: User = { id: '3', roles: ['admin'] };
  const draft: Note = { id: 1, authorId: '1', published: false };
  const published: Note = { id: 2, authorId: '1', published: true };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AuthorizationModule.forRoot({ policies: [NotePolicy] })],
    }).compile();
    await moduleRef.init();
    authz = moduleRef.get(AuthorizationService);
  });

  it('un borrador solo lo ve su autor', async () => {
    expect(await authz.can(NotePolicy, 'view', ana, draft), 'La autora debería ver su borrador.').toBe(true);
    expect(await authz.can(NotePolicy, 'view', luis, draft), 'Otro usuario no debería ver un borrador.').toBe(false);
    expect(await authz.can(NotePolicy, 'view', null, draft), 'Un invitado no debería ver un borrador.').toBe(false);
  });

  it('una nota publicada la ve cualquiera', async () => {
    expect(await authz.can(NotePolicy, 'view', luis, published), 'Una nota publicada es visible para otros usuarios.').toBe(true);
    expect(await authz.can(NotePolicy, 'view', null, published), 'Una nota publicada es visible para invitados.').toBe(true);
  });

  it('solo el autor edita', async () => {
    expect(await authz.can(NotePolicy, 'edit', ana, published), 'La autora debería poder editar.').toBe(true);
    expect(await authz.can(NotePolicy, 'edit', luis, published), 'Otro usuario no debería poder editar.').toBe(false);
    expect(await authz.can(NotePolicy, 'edit', null, published), 'Un invitado no debería poder editar.').toBe(false);
  });

  it('un administrador puede todo', async () => {
    expect(await authz.can(NotePolicy, 'view', root, draft), 'Un admin debería ver el borrador.').toBe(true);
    expect(await authz.can(NotePolicy, 'edit', root, draft), 'Un admin debería poder editar.').toBe(true);
  });
});
