import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { ConexionService, ReporteService } from './reporte.js';

describe('ReporteService', () => {
  let moduleRef: TestingModule;
  let conexion: ConexionService;
  let reporte: ReporteService;

  beforeEach(async () => {
    moduleRef = await Test.createTestingModule({
      providers: [ReporteService, ConexionService],
    }).compile();

    conexion = moduleRef.get(ConexionService);
    reporte = moduleRef.get(ReporteService);
    await moduleRef.init();
  });

  it('la conexión se abre al iniciar el módulo', () => {
    expect(conexion.estado, 'La conexión debería estar abierta antes de cada prueba: ¿falta iniciar el módulo?').toBe('abierta');
  });

  it('el reporte lista los usuarios de la conexión', () => {
    expect(reporte.usuarios()).toBe('ana, luis');
  });

  it('la conexión se cierra al cerrar el módulo', async () => {
    await moduleRef.close();

    expect(conexion.estado).toBe('cerrada');
  });
});
