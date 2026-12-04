import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { Args, Field, GraphQLModule, ID, ObjectType, Query, Resolver } from '@nestjs/graphql';

@ObjectType()
export class Tarea {
  @Field(() => ID)
  id: string;

  @Field()
  texto: string;

  @Field()
  hecha: boolean;
}

@Resolver(() => Tarea)
export class TareasResolver {
  private readonly guardadas: Tarea[] = [{ id: '1', texto: 'Regar las plantas', hecha: false }];

  @Query(() => [Tarea])
  tareas(): Tarea[] {
    return this.guardadas;
  }

  // Exercise: add a mutation `agregarTarea(datos: NuevaTareaInput!)` that stores a new task (not done yet) and returns it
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
