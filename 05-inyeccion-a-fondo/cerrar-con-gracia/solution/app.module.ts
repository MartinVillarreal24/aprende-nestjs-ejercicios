import { Injectable, Module, type OnModuleDestroy } from '@nestjs/common';

@Injectable()
export class ConexionService implements OnModuleDestroy {
  abierta = true;

  // Nest calls this when the application closes, and waits for the promise.
  async onModuleDestroy(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 20));
    this.abierta = false;
  }
}

@Module({
  providers: [ConexionService],
})
export class AppModule {}
