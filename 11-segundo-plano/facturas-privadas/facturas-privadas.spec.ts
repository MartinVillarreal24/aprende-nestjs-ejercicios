import { NotFoundException } from '@nestjs/common';
import { InMemoryDisk, StorageModule } from '@nestjs/storage';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { FacturasService } from './facturas.service.js';

describe('facturas-privadas', () => {
  let publico: InMemoryDisk;
  let privado: InMemoryDisk;
  let servicio: FacturasService;

  beforeEach(async () => {
    publico = new InMemoryDisk();
    privado = new InMemoryDisk();
    const moduleRef = await Test.createTestingModule({
      imports: [StorageModule.forRoot({ default: 'publico', disks: { publico, privado } })],
      providers: [FacturasService],
    }).compile();
    servicio = moduleRef.get(FacturasService);
  });

  it('guardar() escribe en el disco privado, no en el público', async () => {
    await servicio.guardar('2026-001', 'total: 42');

    expect(privado.keys(), 'La factura debería estar en el disco "privado" con la clave "facturas/2026-001.txt".').toEqual(['facturas/2026-001.txt']);
    expect(publico.keys(), 'El disco público no debería recibir facturas.').toEqual([]);
  });

  it('leer() devuelve el texto y lanza NotFoundException si no existe', async () => {
    await servicio.guardar('2026-002', 'total: 10');

    expect(await servicio.leer('2026-002'), 'leer() debería devolver el texto guardado.').toBe('total: 10');
    await expect(servicio.leer('9999'), 'Una factura inexistente debería lanzar NotFoundException.').rejects.toBeInstanceOf(NotFoundException);
  });

  it('archivar() mueve las facturas a archivo/<año>/', async () => {
    await servicio.guardar('2026-001', 'a');
    await servicio.guardar('2026-002', 'b');
    await privado.put('otros/nota.txt', 'no es factura');

    const movidas = await servicio.archivar(2026);

    expect(movidas, 'archivar() debería devolver 2, las facturas movidas.').toBe(2);
    expect(privado.keys().sort(), 'Las facturas deberían estar en archivo/2026/ y no quedar en facturas/.').toEqual([
      'archivo/2026/2026-001.txt',
      'archivo/2026/2026-002.txt',
      'otros/nota.txt',
    ]);
  });
});
