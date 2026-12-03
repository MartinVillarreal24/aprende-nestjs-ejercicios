import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LibrosModule } from './libros.js';

// Escribe pruebas e2e de la API de libros (mira libros.ts).
// Cubre: listar todos, filtrar por autor, obtener uno, un id que no existe
// (404), un id que no es un número (400), crear (201 y el libro creado) y
// borrar (204, y que el libro ya no existe después).
describe('Libros (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [LibrosModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it.todo('GET /libros devuelve los tres libros');
});
