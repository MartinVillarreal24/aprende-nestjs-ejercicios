import {
  ParentBasedSampler,
  type SpanExporter,
  SimpleSpanProcessor,
  TraceIdRatioBasedSampler,
  TracerProvider,
} from '@opentelemetry/sdk-trace';

// Creates the application's trace provider.
//  - A new trace is kept with probability `proporcion` (0 = none, 1 = all).
//  - If the request arrives with a decision already made by its caller (the
//    "sampled" flag of traceparent), the service respects it, whatever the ratio.
export function crearProveedor(exportador: SpanExporter, proporcion: number): TracerProvider {
  return new TracerProvider({
    sampler: new ParentBasedSampler({ root: new TraceIdRatioBasedSampler(proporcion) }),
    spanProcessors: [new SimpleSpanProcessor({ exporter: exportador })],
  });
}
