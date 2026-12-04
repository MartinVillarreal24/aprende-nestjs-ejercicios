import { Module } from '@nestjs/common';
import { Command, CommandRunner, Option } from 'nest-commander';

interface OpcionesSuma {
  doble?: boolean;
}

// Exercise: `suma <numeros...>` prints the sum of the numbers it receives
// (console.log of a single number). With `-d, --doble` it prints the sum
// multiplied by two. If an argument is not a number, throw
// Error('"x" no es un número') with that argument in place of x.
@Command({
  name: 'suma',
  arguments: '<numeros...>',
  description: 'Suma los números que le pases',
})
export class SumaCommand extends CommandRunner {
  async run(parametros: string[], opciones?: OpcionesSuma): Promise<void> {
    const numeros = parametros.map((texto) => {
      const numero = Number(texto);
      if (Number.isNaN(numero)) {
        throw new Error(`"${texto}" no es un número`);
      }
      return numero;
    });
    const suma = numeros.reduce((total, numero) => total + numero, 0);
    console.log(opciones?.doble ? suma * 2 : suma);
  }

  @Option({ flags: '-d, --doble', description: 'Multiplica el resultado por dos' })
  parsearDoble(): boolean {
    return true;
  }
}

@Module({ providers: [SumaCommand] })
export class CliModule {}
