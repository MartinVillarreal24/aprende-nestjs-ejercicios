import { Module } from '@nestjs/common';
import { ApolloFederationDriver, type ApolloFederationDriverConfig } from '@nestjs/apollo';
import {
  Directive,
  Field,
  GraphQLModule,
  ID,
  Int,
  ObjectType,
  Parent,
  Query,
  ResolveField,
  ResolveReference,
  Resolver,
} from '@nestjs/graphql';

// The users subgraph owns Usuario. This subgraph adds one field to it: `resenas`.
@ObjectType()
@Directive('@key(fields: "id")')
export class Usuario {
  @Field(() => ID)
  id: string;

  @Field(() => [Resena])
  resenas?: Resena[];
}

@ObjectType()
@Directive('@key(fields: "id")')
export class Resena {
  @Field(() => ID)
  id: string;

  @Field(() => Int)
  estrellas: number;

  @Field(() => Usuario)
  autor: Usuario;
}

const resenas: Resena[] = [
  { id: 'r1', estrellas: 5, autor: { id: '1' } },
  { id: 'r2', estrellas: 3, autor: { id: '1' } },
  { id: 'r3', estrellas: 4, autor: { id: '2' } },
];

@Resolver(() => Usuario)
export class UsuarioResenasResolver {
  // 1. @ResolveReference(): the gateway sends `{ __typename: 'Usuario', id }`.
  //    This subgraph only knows the id, so return an object with it.
  // 2. @ResolveField(): resolve `resenas` with the reviews whose author has that id.
}

@Resolver(() => Resena)
export class ResenasResolver {
  @Query(() => [Resena])
  todasLasResenas(): Resena[] {
    return resenas;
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
  providers: [UsuarioResenasResolver, ResenasResolver],
})
export class ResenasModule {}
