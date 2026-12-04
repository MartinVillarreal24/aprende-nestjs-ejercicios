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
  imports: [ObserveModule.forRoot({ enabled: false, serviceId: 'tienda' })],
  controllers: [TrazaController],
})
export class AppModule {}

export async function crearApp() {
  const app = await NestFactory.create(AppModule, {
    abortOnError: false,
    instrument: ObserveInstrument,
  });
  await app.init();
  return app;
}
