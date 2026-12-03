import { subject } from '@casl/ability';
import { describe, expect, it } from 'vitest';
import { createAbilityFor, type Article } from './abilities.js';

describe('habilidades-casl', () => {
  const draft: Article = { id: 1, authorId: '1', published: false };
  const published: Article = { id: 2, authorId: '1', published: true };
  const article = (data: Article) => subject('Article', data);

  it('un usuario lee lo publicado y edita lo suyo', () => {
    const luis = createAbilityFor({ id: '2', roles: ['user'] });
    const ana = createAbilityFor({ id: '1', roles: ['user'] });

    expect(luis.can('read', article(published)), 'Cualquiera debería leer un artículo publicado.').toBe(true);
    expect(luis.can('read', article(draft)), 'Un borrador ajeno no se puede leer.').toBe(false);
    expect(luis.can('update', article(published)), 'Luis no es el autor: no puede editar.').toBe(false);
    expect(ana.can('update', article(draft)), 'Ana es la autora: puede editar.').toBe(true);
  });

  it('solo los editores crean artículos', () => {
    expect(createAbilityFor({ id: '2', roles: ['user'] }).can('create', 'Article'), 'Un usuario normal no crea artículos.').toBe(false);
    expect(createAbilityFor({ id: '2', roles: ['editor'] }).can('create', 'Article'), 'Un editor sí crea artículos.').toBe(true);
  });

  it('un admin lo puede todo', () => {
    const root = createAbilityFor({ id: '3', roles: ['admin'] });

    expect(root.can('read', article(draft)), 'Un admin lee borradores.').toBe(true);
    expect(root.can('update', article(draft)), 'Un admin edita cualquier artículo.').toBe(true);
    expect(root.can('create', 'Article'), 'Un admin crea artículos.').toBe(true);
  });
});
