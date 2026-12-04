import { Module } from '@nestjs/common';
import { Command, CommandRunner } from 'nest-commander';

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
    console.log('pendiente');
  }
}

@Module({ providers: [SumaCommand] })
export class CliModule {}
