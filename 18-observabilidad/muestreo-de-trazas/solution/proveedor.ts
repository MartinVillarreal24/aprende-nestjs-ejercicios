import {
  ParentBasedSampler,
  type SpanExporter,
  SimpleSpanProcessor,
  TraceIdRatioBasedSampler,
  TracerProvider,
} from '@opentelemetry/sdk-trace';

// Crea el proveedor de trazas de la aplicación.
//  - Una traza nueva se guarda con probabilidad `proporcion` (0 = ninguna, 1 = todas).
//  - Si la petición llega con una decisión ya tomada por quien la llamó (el indicador
//    "muestreada" de traceparent), el servicio la respeta, sea cual sea la proporción.
export function crearProveedor(exportador: SpanExporter, proporcion: number): TracerProvider {
  return new TracerProvider({
    sampler: new ParentBasedSampler({ root: new TraceIdRatioBasedSampler(proporcion) }),
    spanProcessors: [new SimpleSpanProcessor({ exporter: exportador })],
  });
}
