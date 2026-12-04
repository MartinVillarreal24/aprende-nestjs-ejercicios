import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Injectable, Module } from '@nestjs/common';
import { GraphQLModule, Query, Resolver } from '@nestjs/graphql';

@Injectable()
export class AjustesService {
  readonly rutaGraphql = '/api/v2/graphql';
}

@Module({ providers: [AjustesService], exports: [AjustesService] })
export class AjustesModule {}

@Resolver()
export class HolaResolver {
  @Query(() => String)
  saludo(): string {
    return 'hola';
  }
}

// Exercise: the GraphQL path must come from AjustesService.rutaGraphql, not be written here
@Module({
  imports: [
    AjustesModule,
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      path: '/graphql',
    }),
  ],
  providers: [HolaResolver],
})
export class AppModule {}
