import { type SpanExporter, SimpleSpanProcessor, TracerProvider } from '@opentelemetry/sdk-trace';

// Crea el proveedor de trazas de la aplicación.
//  - Una traza nueva se guarda con probabilidad `proporcion` (0 = ninguna, 1 = todas).
//  - Si la petición llega con una decisión ya tomada por quien la llamó (el indicador
//    "muestreada" de traceparent), el servicio la respeta, sea cual sea la proporción.
export function crearProveedor(exportador: SpanExporter, proporcion: number): TracerProvider {
  // TODO: añade un `sampler` a la configuración: un ParentBasedSampler cuya raíz
  //       sea un TraceIdRatioBasedSampler con esa proporción.
  void proporcion;
  return new TracerProvider({ spanProcessors: [new SimpleSpanProcessor({ exporter: exportador })] });
}
