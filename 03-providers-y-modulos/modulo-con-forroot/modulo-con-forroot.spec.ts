import { Injectable, Module } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { RelojModule, RelojService } from './reloj.js';

@Injectable()
class AgendaService {
  constructor(readonly reloj: RelojService) {}
}

// AgendaModule does not import RelojModule: it relies on forRoot being global.
@Module({ providers: [AgendaService], exports: [AgendaService] })
class AgendaModule {}

describe('modulo-con-forroot', () => {
  it('RelojService llega a módulos que no importan RelojModule', async () => {
    let agenda: AgendaService;
    try {
      const moduleRef = await Test.createTestingModule({
        imports: [RelojModule.forRoot({ zona: 'Europe/Madrid' }), AgendaModule],
      }).compile();
      agenda = moduleRef.get(AgendaService);
    } catch (error) {
      expect.fail(
        `AgendaModule no encuentra RelojService. Marca el módulo dinámico como global. Mensaje de Nest: ${String(error).split('\n')[0]}`,
      );
    }

    expect(agenda.reloj.zona(), 'La zona debería ser la que pasaste a forRoot: "Europe/Madrid".').toBe('Europe/Madrid');
  });
});
