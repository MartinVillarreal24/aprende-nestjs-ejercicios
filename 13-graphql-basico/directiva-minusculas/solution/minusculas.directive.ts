import { getDirective, MapperKind, mapSchema } from '@graphql-tools/utils';
import { defaultFieldResolver, type GraphQLSchema } from 'graphql';

export function minusculasTransformer(schema: GraphQLSchema, nombre: string): GraphQLSchema {
  return mapSchema(schema, {
    [MapperKind.OBJECT_FIELD]: (config) => {
      if (!getDirective(schema, config, nombre)?.[0]) {
        return config;
      }
      const { resolve = defaultFieldResolver } = config;
      config.resolve = async (source, args, context, info) => {
        const resultado = await resolve(source, args, context, info);
        return typeof resultado === 'string' ? resultado.toLowerCase() : resultado;
      };
      return config;
    },
  });
}
