import { type LoggerService } from '@nestjs/common';
import { logs, SeverityNumber } from '@opentelemetry/api-logs';

const logger = logs.getLogger('tienda');

// Un LoggerService de Nest que, en lugar de escribir en la consola, emite
// registros de OpenTelemetry.
export class RegistroOtel implements LoggerService {
  log(mensaje: unknown, contexto?: string) {
    this.emitir(SeverityNumber.INFO, 'INFO', mensaje, contexto);
  }

  warn(mensaje: unknown, contexto?: string) {
    this.emitir(SeverityNumber.WARN, 'WARN', mensaje, contexto);
  }

  error(mensaje: unknown, contexto?: string) {
    this.emitir(SeverityNumber.ERROR, 'ERROR', mensaje, contexto);
  }

  private emitir(severityNumber: SeverityNumber, severityText: string, mensaje: unknown, contexto?: string) {
    logger.emit({
      severityNumber,
      severityText,
      body: String(mensaje),
      attributes: contexto ? { 'nest.contexto': contexto } : {},
    });
  }
}
