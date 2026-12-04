import { getDirective, MapperKind, mapSchema } from '@graphql-tools/utils';
import { defaultFieldResolver, type GraphQLSchema } from 'graphql';

export function recortarTransformer(schema: GraphQLSchema, nombre: string): GraphQLSchema {
  return mapSchema(schema, {
    [MapperKind.OBJECT_FIELD]: (config) => {
      const directiva = getDirective(schema, config, nombre)?.[0];
      if (!directiva) {
        return config;
      }
      const { max } = directiva as { max: number };
      const { resolve = defaultFieldResolver } = config;
      config.resolve = async (source, args, context, info) => {
        const resultado = await resolve(source, args, context, info);
        return typeof resultado === 'string' ? resultado.slice(0, max) : resultado;
      };
      return config;
    },
  });
}
