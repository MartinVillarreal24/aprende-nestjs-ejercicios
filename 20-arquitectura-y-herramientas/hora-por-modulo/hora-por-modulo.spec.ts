import { NestFactory } from '@nestjs/core';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { INestApplicationContext } from '@nestjs/common';
import { AppModule, BogotaModule, ciudadDe, MadridModule } from './relojes.js';

describe('hora-por-modulo', () => {
  let app: INestApplicationContext;

  beforeAll(async () => {
    app = await NestFactory.createApplicationContext(AppModule, {
      logger: false,
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it('devuelve el reloj de MadridModule', () => {
    expect(
      ciudadDe(app, MadridModule),
      'ciudadDe(app, MadridModule) debería devolver "Madrid".',
    ).toBe('Madrid');
  });

  it('devuelve el reloj de BogotaModule', () => {
    expect(
      ciudadDe(app, BogotaModule),
      'ciudadDe(app, BogotaModule) debería devolver "Bogotá": navega al módulo con app.select(modulo) y pide el servicio con { strict: true }.',
    ).toBe('Bogotá');
  });
});
