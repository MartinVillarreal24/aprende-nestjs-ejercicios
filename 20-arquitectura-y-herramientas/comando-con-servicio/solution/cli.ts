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
  constructor(private readonly tareas: TareasService) {
    super();
  }

  async run(): Promise<void> {
    for (const titulo of this.tareas.pendientes()) {
      console.log(`- ${titulo}`);
    }
  }
}

@Module({ providers: [TareasService, PendientesCommand] })
export class CliModule {}
