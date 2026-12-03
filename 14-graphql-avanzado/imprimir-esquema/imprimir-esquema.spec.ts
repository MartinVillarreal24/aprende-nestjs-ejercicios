import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import { construirEsquema, creados } from './generar-esquema.js';

// Load graphql the same way @nestjs/graphql does (Node's CommonJS entry), so
// printSchema accepts the schema that Nest built.
const { printSchema } = createRequire(import.meta.url)('graphql') as typeof import('graphql');

describe('imprimir-esquema', () => {
  it('devuelve el esquema con los tipos, consultas y mutaciones', async () => {
    const sdl = printSchema(await construirEsquema());

    expect(sdl, 'El SDL debería incluir el tipo Disco con sus campos.').toContain('type Disco {\n  titulo: String!\n  pistas: Int!\n}');
    expect(sdl, 'El SDL debería incluir la consulta discos.').toContain('discos: [Disco!]!');
    expect(sdl, 'El SDL debería incluir la mutación agregarDisco.').toContain('agregarDisco(titulo: String!): Disco!');
  });

  it('no crea las dependencias del resolutor', async () => {
    await construirEsquema();

    expect(creados.baseDeDatos, 'Para construir el esquema no hace falta instanciar BaseDeDatos: usa GraphQLSchemaBuilderModule.').toBe(0);
  });
});
