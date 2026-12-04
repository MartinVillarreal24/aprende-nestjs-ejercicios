import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module, ValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { Args, Field, GraphQLModule, InputType, Int, Mutation, ObjectType, Query, Resolver } from '@nestjs/graphql';

@InputType()
export class NuevoUsuarioInput {
  // Exercise: nombre must have between 3 and 20 characters, edad must be an integer from 18 up, correo must be an email
  @Field()
  nombre: string;

  @Field(() => Int)
  edad: number;

  @Field()
  correo: string;
}

@ObjectType()
export class Usuario {
  @Field()
  nombre: string;

  @Field(() => Int)
  edad: number;

  @Field()
  correo: string;
}

@Resolver(() => Usuario)
export class UsuariosResolver {
  @Query(() => Boolean)
  vivo(): boolean {
    return true;
  }

  @Mutation(() => Usuario)
  registrar(@Args('datos') datos: NuevoUsuarioInput): Usuario {
    return { nombre: datos.nombre, edad: datos.edad, correo: datos.correo };
  }
}

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
    }),
  ],
  providers: [UsuariosResolver, { provide: APP_PIPE, useValue: new ValidationPipe({ transform: true }) }],
})
export class AppModule {}
