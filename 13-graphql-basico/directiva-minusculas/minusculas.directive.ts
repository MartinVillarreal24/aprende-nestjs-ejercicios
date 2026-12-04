import { getDirective, MapperKind, mapSchema } from '@graphql-tools/utils';
import { defaultFieldResolver, type GraphQLSchema } from 'graphql';

// Exercise: every field marked with the directive `@<nombre>` must return its text in lowercase
export function minusculasTransformer(schema: GraphQLSchema, nombre: string): GraphQLSchema {
  return mapSchema(schema, {
    [MapperKind.OBJECT_FIELD]: (config) => {
      return config;
    },
  });
}
