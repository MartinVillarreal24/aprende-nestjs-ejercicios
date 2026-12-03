import { Module } from '@nestjs/common';
import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { GraphQLModule } from '@nestjs/graphql';
import { ProductosResolver } from './productos.resolver.js';
import { MedirComplejidadPlugin } from './medir-complejidad.plugin.js';

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      includeStacktraceInErrorResponses: false,
    }),
  ],
  providers: [ProductosResolver, MedirComplejidadPlugin],
})
export class AppModule {}
