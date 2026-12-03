import { Module } from '@nestjs/common';
import { ApolloFederationDriver, type ApolloFederationDriverConfig } from '@nestjs/apollo';
import { Args, Directive, Field, GraphQLModule, ID, ObjectType, Query, ResolveReference, Resolver } from '@nestjs/graphql';

// 1. Make Usuario an entity of the federated graph, identified by its `id`.
@ObjectType()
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

  // 2. Add a method decorated with @ResolveReference() that receives the
  //    reference `{ __typename, id }` sent by the gateway and returns the user.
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
