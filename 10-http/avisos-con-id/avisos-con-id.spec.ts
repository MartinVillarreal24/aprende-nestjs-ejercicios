import { Module } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import type { AddressInfo } from 'node:net';
import { setTimeout as esperar } from 'node:timers/promises';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AvisosController, AvisosService } from './avisos.controller.js';

@Module({ controllers: [AvisosController], providers: [AvisosService] })
class AppModule {}

describe('avisos-con-id: GET /avisos', () => {
  let app: INestApplication;
  let base: string;
  let servicio: AvisosService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.listen(0);
    base = `http://127.0.0.1:${(app.getHttpServer().address() as AddressInfo).port}`;
    servicio = app.get(AvisosService);
  });

  afterAll(async () => {
    await app.close();
  });

  const publicar = (titulo: string) =>
    fetch(`${base}/avisos`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ titulo }),
    });

  it('envía cada aviso con tipo, id, retry y datos, y cuenta las conexiones', async () => {
    const control = new AbortController();
    try {
      await comprobar(control);
    } finally {
      control.abort();
    }
    await esperar(100);
    expect(servicio.conectados, 'Al irse el cliente, conectados debería volver a 0. Usa finalize().').toBe(0);
  });

  it('cuenta los ids por conexión: cada cliente empieza en 1', async () => {
    const controlA = new AbortController();
    const controlB = new AbortController();
    const controlC = new AbortController();
    try {
      const a = await fetch(`${base}/avisos`, { signal: controlA.signal });
      const b = await fetch(`${base}/avisos`, { signal: controlB.signal });
      await esperar(50);
      await publicar('uno');
      await publicar('dos');
      const [textoA, textoB] = await Promise.all([leerHasta(a, 'dos'), leerHasta(b, 'dos')]);
      for (const texto of [textoA, textoB]) {
        expect(texto, 'Cada conexión debería numerar sus eventos desde id: 1 (no uses un contador global).').toContain('id: 1\n');
        expect(texto, 'El segundo evento de cada conexión debería llevar id: 2.').toContain('id: 2\n');
        expect(texto, 'Los ids deberían contarse por conexión: con dos clientes no puede aparecer id: 3.').not.toContain('id: 3');
      }

      // A client that connects later starts from the beginning too.
      const c = await fetch(`${base}/avisos`, { signal: controlC.signal });
      await esperar(50);
      await publicar('tres');
      const textoC = await leerHasta(c, 'tres');
      expect(textoC, 'Una conexión nueva debería empezar en id: 1, sin importar cuántos eventos se enviaron antes.').toContain('id: 1\n');
      expect(textoC, 'La conexión nueva solo ha visto un evento: no debería llevar id: 2.').not.toContain('id: 2');
    } finally {
      controlA.abort();
      controlB.abort();
      controlC.abort();
    }
    await esperar(100);
    expect(servicio.conectados, 'Al irse todos los clientes, conectados debería volver a 0.').toBe(0);
  });

  async function leerHasta(respuesta: Response, marca: string): Promise<string> {
    const lector = respuesta.body!.getReader();
    let texto = '';
    while (!texto.includes(marca)) {
      const { value, done } = await lector.read();
      if (done) break;
      texto += new TextDecoder().decode(value);
    }
    return texto;
  }

  async function comprobar(control: AbortController): Promise<void> {
    const respuesta = await fetch(`${base}/avisos`, { signal: control.signal });
    expect(respuesta.headers.get('content-type')).toContain('text/event-stream');
    await esperar(50);
    expect(servicio.conectados, 'Con un cliente conectado, conectados debería valer 1.').toBe(1);

    await publicar('primero');
    await publicar('segundo');
    await esperar(50);

    const lector = respuesta.body!.getReader();
    let texto = '';
    while (!texto.includes('segundo')) {
      const { value, done } = await lector.read();
      if (done) break;
      texto += new TextDecoder().decode(value);
    }

    expect(texto, 'Cada evento debería llevar la línea "event: aviso" (campo type).').toContain('event: aviso');
    expect(texto, 'El primer evento de la conexión debería llevar id: 1 (campo id, como texto).').toContain('id: 1\n');
    expect(texto, 'El segundo evento debería llevar id: 2.').toContain('id: 2\n');
    expect(texto, 'Cada evento debería llevar retry: 3000.').toContain('retry: 3000');
    expect(texto, 'Los datos deberían ser {"titulo":"primero"} (data es un objeto con titulo).').toContain('data: {"titulo":"primero"}');
  }
});
