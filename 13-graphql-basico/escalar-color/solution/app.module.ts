import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { Args, CustomScalar, GraphQLModule, Query, Resolver, Scalar } from '@nestjs/graphql';
import { Kind, type ValueNode } from 'graphql';

// The TypeScript side of the scalar: a color is a plain string such as '#ff8800'
export class ColorHex {}

const FORMATO = /^#[0-9a-fA-F]{6}$/;

function validar(valor: unknown): string {
  if (typeof valor !== 'string' || !FORMATO.test(valor)) {
    throw new TypeError(`${String(valor)} no es un color hexadecimal como #ff8800`);
  }
  return valor;
}

@Scalar('ColorHex', () => ColorHex)
export class ColorHexScalar implements CustomScalar<string, string> {
  description = 'Un color en hexadecimal, como #ff8800';

  parseValue(valor: unknown): string {
    return validar(valor);
  }

  serialize(valor: unknown): string {
    return validar(valor);
  }

  parseLiteral(ast: ValueNode): string {
    return validar(ast.kind === Kind.STRING ? ast.value : undefined);
  }
}

@Resolver()
export class ColoresResolver {
  @Query(() => ColorHex)
  colorFavorito(): string {
    return '#FF8800';
  }

  @Query(() => ColorHex)
  pintar(@Args('color', { type: () => ColorHex }) color: string): string {
    return color;
  }
}

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
    }),
  ],
  providers: [ColorHexScalar, ColoresResolver],
})
export class AppModule {}
