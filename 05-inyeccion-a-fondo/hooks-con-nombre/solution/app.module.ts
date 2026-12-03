import { Injectable, Module } from '@nestjs/common';

export const eventos: string[] = [];

// Nest matches hooks by their exact name.
@Injectable()
export class DiarioService {
  onModuleInit(): void {
    eventos.push('init');
  }

  onApplicationBootstrap(): void {
    eventos.push('bootstrap');
  }

  onModuleDestroy(): void {
    eventos.push('destroy');
  }

  onApplicationShutdown(): void {
    eventos.push('shutdown');
  }
}

@Module({
  providers: [DiarioService],
})
export class AppModule {}
