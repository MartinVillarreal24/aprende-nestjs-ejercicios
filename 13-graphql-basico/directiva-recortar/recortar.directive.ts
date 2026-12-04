import { getDirective, MapperKind, mapSchema } from '@graphql-tools/utils';
import { defaultFieldResolver, type GraphQLSchema } from 'graphql';

// Exercise: a field marked `@<nombre>(max: N)` must return its text cut to the first N characters
export function recortarTransformer(schema: GraphQLSchema, nombre: string): GraphQLSchema {
  return mapSchema(schema, {
    [MapperKind.OBJECT_FIELD]: (config) => {
      return config;
    },
  });
}
