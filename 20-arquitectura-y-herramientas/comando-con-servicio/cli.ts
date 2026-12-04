import { Injectable, Module } from '@nestjs/common';
import { Command, CommandRunner } from 'nest-commander';

@Injectable()
export class TareasService {
  pendientes(): string[] {
    return ['Aprender Nest', 'Escribir un script'];
  }
}

// Exercise: `pendientes` asks TareasService (injected, as in any provider)
// for the pending tasks and prints each one with console.log on its own
// line, as "- <title>".
@Command({
  name: 'pendientes',
  description: 'Lista las tareas pendientes',
})
export class PendientesCommand extends CommandRunner {
  async run(): Promise<void> {
    console.log('pendiente');
  }
}

@Module({ providers: [TareasService, PendientesCommand] })
export class CliModule {}
