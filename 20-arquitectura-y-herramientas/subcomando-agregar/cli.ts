import { Injectable, Module } from '@nestjs/common';
import { Command, CommandRunner, SubCommand } from 'nest-commander';

@Injectable()
export class TareasService {
  private readonly tareas: string[] = [];

  agregar(titulo: string): void {
    this.tareas.push(titulo);
  }

  listar(): string[] {
    return [...this.tareas];
  }
}

@SubCommand({ name: 'listar', description: 'Lista las tareas' })
export class ListarCommand extends CommandRunner {
  constructor(private readonly tareas: TareasService) {
    super();
  }

  async run(): Promise<void> {
    for (const titulo of this.tareas.listar()) console.log(titulo);
  }
}

// Exercise: `tareas agregar <titulo>` stores the title in TareasService and
// prints "agregada: <titulo>". Make AgregarCommand a sub command of
// `tareas`, and register it wherever a sub command must be registered.
export class AgregarCommand extends CommandRunner {
  async run(): Promise<void> {}
}

@Command({
  name: 'tareas',
  description: 'Trabaja con las tareas',
  subCommands: [ListarCommand],
})
export class TareasCommand extends CommandRunner {
  async run(): Promise<void> {
    this.command.help();
  }
}

@Module({ providers: [TareasService, TareasCommand, ListarCommand] })
export class CliModule {}
