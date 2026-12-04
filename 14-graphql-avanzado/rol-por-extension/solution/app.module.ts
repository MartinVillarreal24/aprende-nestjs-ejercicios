import { Module } from '@nestjs/common';
import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { GraphQLModule } from '@nestjs/graphql';
import { CuentasResolver } from './cuentas.resolver.js';
import { verificarRol } from './verificar-rol.middleware.js';

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      includeStacktraceInErrorResponses: false,
      buildSchemaOptions: { fieldMiddleware: [verificarRol] },
    }),
  ],
  providers: [CuentasResolver],
})
export class AppModule {}
