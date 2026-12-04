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
    // Exercise: serve the API at /api/graphql, without the GraphiQL page, with the schema sorted alphabetically
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
    }),
  ],
  providers: [FrutasResolver],
})
export class AppModule {}
