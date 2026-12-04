import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('agregar-tarea', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const consulta = (query: string, variables?: Record<string, unknown>) =>
    request(app.getHttpServer()).post('/graphql').send({ query, variables });

  it('agregarTarea devuelve la tarea creada', async () => {
    const res = await consulta('mutation { agregarTarea(datos: { texto: "Comprar tierra" }) { id texto hecha } }');

    expect(res.body.errors?.[0]?.message, 'Falta la mutación agregarTarea: declárala con @Mutation y un tipo de entrada con @InputType.').toBeUndefined();
    expect(res.body.data.agregarTarea, 'La tarea nueva debería tener id "2", el texto recibido y hecha: false.').toEqual({
      id: '2',
      texto: 'Comprar tierra',
      hecha: false,
    });
  });

  it('la tarea queda guardada y se ve en la consulta', async () => {
    await consulta('mutation { agregarTarea(datos: { texto: "Podar" }) { id } }');
    const res = await consulta('{ tareas { texto } }');

    expect(res.body.data?.tareas.map((t: { texto: string }) => t.texto), 'Después de agregar, { tareas } debería incluir el texto nuevo.').toContain('Podar');
  });

  it('acepta el tipo de entrada como variable NuevaTareaInput!', async () => {
    const res = await consulta('mutation Agregar($datos: NuevaTareaInput!) { agregarTarea(datos: $datos) { texto } }', {
      datos: { texto: 'Variables' },
    });

    expect(res.body.errors?.[0]?.message, 'El tipo de entrada debería llamarse NuevaTareaInput.').toBeUndefined();
    expect(res.body.data.agregarTarea).toEqual({ texto: 'Variables' });
  });
});
