import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { PantallaModule, PantallaService } from './pantalla.js';

describe('ajustes-remotos', () => {
  it('PantallaService usa los ajustes descargados con la URL configurada', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [PantallaModule] }).compile();

    expect(
      moduleRef.get(PantallaService).descripcion(),
      'descripcion() debería ser "oscuro desde https://ejemplo.test/ajustes": llama a cargarAjustes con la URL_BASE desde una fábrica asíncrona.',
    ).toBe('oscuro desde https://ejemplo.test/ajustes');
  });
});
