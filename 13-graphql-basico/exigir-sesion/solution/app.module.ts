import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { ForbiddenException, Module, UnauthorizedException } from '@nestjs/common';
import { Args, Context, Field, GraphQLModule, ID, Mutation, ObjectType, Query, Resolver } from '@nestjs/graphql';

const SESIONES: Record<string, string> = { 'token-ana': 'ana', 'token-beto': 'beto' };

export interface Contexto {
  usuario?: string;
}

@ObjectType()
export class Nota {
  @Field(() => ID)
  id: string;

  @Field()
  texto: string;

  @Field()
  dueno: string;
}

@Resolver(() => Nota)
export class NotasResolver {
  private readonly guardadas: Nota[] = [{ id: 'n1', texto: 'Comprar pan', dueno: 'ana' }];

  @Query(() => [Nota])
  notas(): Nota[] {
    return this.guardadas;
  }

  @Mutation(() => Nota)
  crearNota(@Args('texto') texto: string, @Context() contexto: Contexto): Nota {
    if (!contexto.usuario) {
      throw new UnauthorizedException('Inicia sesión para crear notas');
    }
    const nota = { id: `n${this.guardadas.length + 1}`, texto, dueno: contexto.usuario };
    this.guardadas.push(nota);
    return nota;
  }

  @Mutation(() => Boolean)
  borrarNota(@Args('id', { type: () => ID }) id: string, @Context() contexto: Contexto): boolean {
    if (!contexto.usuario) {
      throw new UnauthorizedException('Inicia sesión para borrar notas');
    }
    const nota = this.guardadas.find((candidata) => candidata.id === id);
    if (nota && nota.dueno !== contexto.usuario) {
      throw new ForbiddenException('Solo su dueño puede borrar la nota');
    }
    this.guardadas.splice(0, this.guardadas.length, ...this.guardadas.filter((candidata) => candidata.id !== id));
    return true;
  }
}

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      context: ({ req }: { req: { headers: Record<string, string | undefined> } }): Contexto => {
        const token = req.headers.authorization?.replace(/^Bearer /, '');
        return { usuario: token ? SESIONES[token] : undefined };
      },
    }),
  ],
  providers: [NotasResolver],
})
export class AppModule {}
