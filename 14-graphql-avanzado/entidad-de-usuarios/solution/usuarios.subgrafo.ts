import { Module } from '@nestjs/common';
import { ApolloFederationDriver, type ApolloFederationDriverConfig } from '@nestjs/apollo';
import { Args, Directive, Field, GraphQLModule, ID, ObjectType, Query, ResolveReference, Resolver } from '@nestjs/graphql';

@ObjectType()
@Directive('@key(fields: "id")')
export class Usuario {
  @Field(() => ID)
  id: string;

  @Field()
  nombre: string;
}

const usuarios: Usuario[] = [
  { id: '1', nombre: 'Ana' },
  { id: '2', nombre: 'Beto' },
];

@Resolver(() => Usuario)
export class UsuariosResolver {
  @Query(() => Usuario, { nullable: true })
  usuario(@Args('id', { type: () => ID }) id: string): Usuario | undefined {
    return usuarios.find((usuario) => usuario.id === id);
  }

  @ResolveReference()
  resolverReferencia(referencia: { __typename: string; id: string }): Usuario | undefined {
    return usuarios.find((usuario) => usuario.id === referencia.id);
  }
}

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloFederationDriverConfig>({
      driver: ApolloFederationDriver,
      autoSchemaFile: { federation: 2 },
      includeStacktraceInErrorResponses: false,
    }),
  ],
  providers: [UsuariosResolver],
})
export class UsuariosModule {}
