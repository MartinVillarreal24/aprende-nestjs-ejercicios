import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { GraphQLModule, Query, Resolver } from '@nestjs/graphql';

@Resolver()
export class HoraResolver {
  @Query(() => String)
  horaDelServidor(): string {
    return '12:00';
  }
}

// Exercise: the GraphQL schema is built from the resolvers registered in `providers`
@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
    }),
  ],
  providers: [],
})
export class AppModule {}
