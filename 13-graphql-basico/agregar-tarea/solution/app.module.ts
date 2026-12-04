import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { Args, Field, GraphQLModule, ID, InputType, Mutation, ObjectType, Query, Resolver } from '@nestjs/graphql';

@ObjectType()
export class Tarea {
  @Field(() => ID)
  id: string;

  @Field()
  texto: string;

  @Field()
  hecha: boolean;
}

@InputType()
export class NuevaTareaInput {
  @Field()
  texto: string;
}

@Resolver(() => Tarea)
export class TareasResolver {
  private readonly guardadas: Tarea[] = [{ id: '1', texto: 'Regar las plantas', hecha: false }];

  @Query(() => [Tarea])
  tareas(): Tarea[] {
    return this.guardadas;
  }

  @Mutation(() => Tarea)
  agregarTarea(@Args('datos') datos: NuevaTareaInput): Tarea {
    const tarea: Tarea = { id: String(this.guardadas.length + 1), texto: datos.texto, hecha: false };
    this.guardadas.push(tarea);
    return tarea;
  }
}

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
    }),
  ],
  providers: [TareasResolver],
})
export class AppModule {}
