import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';
import { configureApp } from './setup.js';

describe('cabeceras-seguras', () => {
  let app: INestApplication;
  let headers: Record<string, string>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
    headers = (await request(app.getHttpServer()).get('/')).headers as Record<string, string>;
  });

  afterAll(async () => {
    await app.close();
  });

  it('activa las cabeceras de seguridad por defecto', () => {
    expect(headers['x-content-type-options'], 'Llama a app.useSecurityHeaders(...) para activar las cabeceras.').toBe('nosniff');
    expect(headers['x-powered-by'], 'X-Powered-By no debería enviarse.').toBeUndefined();
  });

  it('prohíbe que otras webs metan tu página en un marco', () => {
    expect(headers['x-frame-options'], 'X-Frame-Options debería ser DENY.').toBe('DENY');
  });

  it('pide HTTPS durante dos años y permite precargar', () => {
    expect(headers['strict-transport-security'], 'maxAge de 63072000 segundos y preload.').toBe('max-age=63072000; includeSubDomains; preload');
  });

  it('permite scripts propios y los de la CDN', () => {
    expect(headers['content-security-policy'], 'script-src debería incluir \'self\' y https://cdn.ejemplo.com.').toContain("script-src 'self' https://cdn.ejemplo.com;");
  });

  it('envía el referrer solo dentro del mismo origen', () => {
    expect(headers['referrer-policy'], 'Referrer-Policy debería ser same-origin.').toBe('same-origin');
  });
});
