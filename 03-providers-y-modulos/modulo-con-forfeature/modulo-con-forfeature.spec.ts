import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { LibrosModule, LibrosService } from './almacen.js';

describe('modulo-con-forfeature', () => {
  it('LibrosService recibe la colección "libros"', async () => {
    let servicio: LibrosService;
    try {
      const moduleRef = await Test.createTestingModule({ imports: [LibrosModule] }).compile();
      servicio = moduleRef.get(LibrosService);
    } catch (error) {
      expect.fail(
        `Nest no puede crear LibrosService: forFeature debe ofrecer y exportar el token de la colección. Mensaje de Nest: ${String(error).split('\n')[0]}`,
      );
    }

    expect(servicio.agregar('Dune'), 'La primera adición debería devolver "libros: 1".').toBe('libros: 1');
    expect(servicio.agregar('Emma'), 'La segunda adición debería devolver "libros: 2".').toBe('libros: 2');
  });
});
