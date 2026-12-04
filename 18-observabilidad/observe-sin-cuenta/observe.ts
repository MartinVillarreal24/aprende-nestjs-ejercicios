import { Controller, Get, Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { createObserveModule, TracerService } from '@nestjs/observe';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Controller()
export class TrazaController {
  constructor(private readonly tracer: TracerService) {}

  @Get('traza')
  traza() {
    return { traceId: this.tracer.currentTraceId() };
  }
}

@Module({
  // TODO: registra ObserveModule sin cuenta: apagado, con un serviceId.
  imports: [],
  controllers: [TrazaController],
})
export class AppModule {}

export async function crearApp() {
  // TODO: pasa ObserveInstrument a NestFactory.create con la opción `instrument`.
  const app = await NestFactory.create(AppModule, { abortOnError: false });
  await app.init();
  return app;
}
