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

@Module({
  imports: [
    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      driver: ApolloDriver,
      imports: [AjustesModule],
      inject: [AjustesService],
      useFactory: (ajustes: AjustesService) => ({
        autoSchemaFile: true,
        path: ajustes.rutaGraphql,
      }),
    }),
  ],
  providers: [HolaResolver],
})
export class AppModule {}
