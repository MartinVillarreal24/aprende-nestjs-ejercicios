import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { GraphQLModule, Query, Resolver } from '@nestjs/graphql';

@Resolver()
export class FrutasResolver {
  @Query(() => String)
  zanahoria(): string {
    return 'naranja';
  }

  @Query(() => String)
  manzana(): string {
    return 'roja';
  }

  @Query(() => String)
  banana(): string {
    return 'amarilla';
  }
}

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      path: '/api/graphql',
      graphiql: false,
      sortSchema: true,
    }),
  ],
  providers: [FrutasResolver],
})
export class AppModule {}
