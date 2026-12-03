import { type CanActivate, type ExecutionContext, Injectable, Module, UseGuards } from '@nestjs/common';
import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import {
  Field,
  GqlExecutionContext,
  GraphQLModule,
  Int,
  ObjectType,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';

@Injectable()
export class SoloAdminGuard implements CanActivate {
  canActivate(contexto: ExecutionContext): boolean {
    const req = GqlExecutionContext.create(contexto).getContext().req;
    return req.headers['x-rol'] === 'admin';
  }
}

@ObjectType()
export class Producto {
  @Field()
  nombre: string;

  @Field(() => Int)
  precio: number;
}

@Resolver(() => Producto)
export class ProductosResolver {
  @Query(() => Producto)
  producto(): Producto {
    return { nombre: 'Lámpara', precio: 30 };
  }

  // The cost is private: only admins may read it.
  @ResolveField(() => Int, { nullable: true })
  @UseGuards(SoloAdminGuard)
  costo(@Parent() producto: Producto): number {
    return producto.precio - 12;
  }
}

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      includeStacktraceInErrorResponses: false,
      fieldResolverEnhancers: ['guards'],
    }),
  ],
  providers: [ProductosResolver],
})
export class AppModule {}
