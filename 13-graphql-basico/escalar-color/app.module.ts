import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { Args, CustomScalar, GraphQLModule, Query, Resolver, Scalar } from '@nestjs/graphql';
import { Kind, type ValueNode } from 'graphql';

// The TypeScript side of the scalar: a color is a plain string such as '#ff8800'
export class ColorHex {}

// Exercise: ColorHex must only accept texts like '#ff8800' (a # and six hexadecimal digits), both coming in and going out
@Scalar('ColorHex', () => ColorHex)
export class ColorHexScalar implements CustomScalar<string, string> {
  description = 'Un color en hexadecimal, como #ff8800';

  parseValue(valor: unknown): string {
    return String(valor);
  }

  serialize(valor: unknown): string {
    return String(valor);
  }

  parseLiteral(ast: ValueNode): string {
    return ast.kind === Kind.STRING ? ast.value : '';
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
