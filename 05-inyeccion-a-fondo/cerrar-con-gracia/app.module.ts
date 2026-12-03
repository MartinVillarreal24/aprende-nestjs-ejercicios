import { Injectable, Module } from '@nestjs/common';

@Injectable()
export class ConexionService {
  abierta = true;

  // Exercise: Nest must call this when the application closes, and wait for it.
  async cerrar(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 20));
    this.abierta = false;
  }
}

@Module({
  providers: [ConexionService],
})
export class AppModule {}
