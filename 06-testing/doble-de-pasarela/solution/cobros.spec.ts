import { BadRequestException, ConflictException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CobrosService, PasarelaService } from './cobros.js';

describe('CobrosService', () => {
  let cobros: CobrosService;
  const pasarela = { cobrar: vi.fn() };

  beforeEach(async () => {
    pasarela.cobrar.mockReset();
    const moduleRef = await Test.createTestingModule({
      providers: [CobrosService, { provide: PasarelaService, useValue: pasarela }],
    }).compile();

    cobros = moduleRef.get(CobrosService);
  });

  it('cobra al cliente en céntimos y devuelve el id del cobro', async () => {
    pasarela.cobrar.mockResolvedValue({ ok: true, id: 'cobro-1' });

    const id = await cobros.cobrar('ana', 12.5);

    expect(id).toBe('cobro-1');
    expect(pasarela.cobrar).toHaveBeenCalledTimes(1);
    expect(pasarela.cobrar).toHaveBeenCalledWith('ana', 1250);
  });

  it('redondea los céntimos', async () => {
    pasarela.cobrar.mockResolvedValue({ ok: true, id: 'cobro-2' });

    await cobros.cobrar('luis', 0.1 + 0.2);

    expect(pasarela.cobrar).toHaveBeenCalledWith('luis', 30);
  });

  it('avisa cuando la pasarela rechaza el cobro', async () => {
    pasarela.cobrar.mockResolvedValue({ ok: false, id: 'cobro-3' });

    await expect(cobros.cobrar('ana', 5)).rejects.toThrow(ConflictException);
  });

  it('rechaza un importe que no es mayor que 0 sin llamar a la pasarela', async () => {
    await expect(cobros.cobrar('ana', 0)).rejects.toThrow(BadRequestException);
    await expect(cobros.cobrar('ana', -3)).rejects.toThrow(BadRequestException);

    expect(pasarela.cobrar).not.toHaveBeenCalled();
  });
});
