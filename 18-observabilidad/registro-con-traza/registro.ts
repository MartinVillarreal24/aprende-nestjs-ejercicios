import { type LoggerService } from '@nestjs/common';
import { logs, SeverityNumber } from '@opentelemetry/api-logs';

const logger = logs.getLogger('tienda');

// Un LoggerService de Nest que, en lugar de escribir en la consola, emite
// registros de OpenTelemetry.
export class RegistroOtel implements LoggerService {
  log(mensaje: unknown, contexto?: string) {
    // TODO: emite un registro con logger.emit({ ... }):
    //  - severityNumber INFO y severityText 'INFO';
    //  - body: el mensaje;
    //  - attributes: { 'nest.contexto': contexto } (si hay contexto).
    void logger;
    void SeverityNumber;
    void mensaje;
    void contexto;
  }

  warn(mensaje: unknown, contexto?: string) {
    // TODO: igual que log(), con severidad WARN.
    void mensaje;
    void contexto;
  }

  error(mensaje: unknown, contexto?: string) {
    // TODO: igual que log(), con severidad ERROR.
    void mensaje;
    void contexto;
  }
}
