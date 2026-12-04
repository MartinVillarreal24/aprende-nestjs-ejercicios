import { PGlite } from '@electric-sql/pglite';
import { OutboxModule, OutboxStorage } from '@nestjs/outbox';
import { PostgresOutboxStore, fromDrizzle } from '@nestjs/outbox/postgres';
import { Test } from '@nestjs/testing';
import { drizzle } from 'drizzle-orm/pglite';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { BienvenidaService, CorreoService } from './bienvenida.js';

// One PGlite (PostgreSQL in WebAssembly) per file; the outbox schema is rebuilt before each test.
vi.setConfig({ testTimeout: 30_000, hookTimeout: 30_000 });

describe('correo-sin-duplicados', () => {
  let pg: PGlite;
  let db: ReturnType<typeof drizzle>;
  let servicio: BienvenidaService;
  let correo: CorreoService;
  let cerrar: () => Promise<void>;

  beforeAll(async () => {
    pg = new PGlite();
    db = drizzle(pg);
    await pg.waitReady;
  });

  afterAll(async () => {
    await pg.close();
  });

  beforeEach(async () => {
    await pg.exec('drop schema if exists nest_outbox cascade;');
    const moduleRef = await Test.createTestingModule({
      imports: [OutboxModule.forRoot({ relay: { enabled: false } })],
      providers: [
        {
          provide: PostgresOutboxStore,
          inject: [OutboxStorage],
          useFactory: (almacen: OutboxStorage) => new PostgresOutboxStore({ executor: fromDrizzle(db as never) }, almacen),
        },
        BienvenidaService,
        CorreoService,
      ],
    }).compile();
    await moduleRef.init();
    servicio = moduleRef.get(BienvenidaService);
    correo = moduleRef.get(CorreoService);
    cerrar = () => moduleRef.close();
  });

  afterEach(async () => {
    await cerrar();
  });

  it('la primera vez envía el correo y devuelve true', async () => {
    const enviado = await servicio.enviar('msg-1', 'ana@ejemplo.test');

    expect(enviado).toBe(true);
    expect(correo.enviados).toEqual(['ana@ejemplo.test']);
  });

  it('el mismo mensaje entregado otra vez no envía un segundo correo', async () => {
    await servicio.enviar('msg-1', 'ana@ejemplo.test');
    const repetido = await servicio.enviar('msg-1', 'ana@ejemplo.test');

    expect(repetido, 'Un duplicado debería devolver false.').toBe(false);
    expect(correo.enviados, 'Ana debería recibir un solo correo aunque el mensaje llegue dos veces. ¿Usas bandeja.process con el id del mensaje?').toEqual(['ana@ejemplo.test']);
  });

  it('mensajes distintos sí envían correos distintos', async () => {
    await servicio.enviar('msg-1', 'ana@ejemplo.test');
    await servicio.enviar('msg-2', 'luis@ejemplo.test');

    expect(correo.enviados).toEqual(['ana@ejemplo.test', 'luis@ejemplo.test']);
  });
});
