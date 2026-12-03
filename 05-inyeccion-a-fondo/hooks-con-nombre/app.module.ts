import { Injectable, Module } from '@nestjs/common';

export const eventos: string[] = [];

// Exercise: Nest matches hooks by their exact name. Two of these never run.
@Injectable()
export class DiarioService {
  onModuleInit(): void {
    eventos.push('init');
  }

  onApplicationBootStrap(): void {
    eventos.push('bootstrap');
  }

  onModuleDestroy(): void {
    eventos.push('destroy');
  }

  onApplicationShutDown(): void {
    eventos.push('shutdown');
  }
}

@Module({
  providers: [DiarioService],
})
export class AppModule {}
