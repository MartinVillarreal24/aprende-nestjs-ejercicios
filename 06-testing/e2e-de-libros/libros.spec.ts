import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LibrosModule } from './libros.js';

// Exercise: write e2e tests for the books API (see libros.ts).
// Cover: listing all, filtering by author, getting one, an id that does not
// exist (404), an id that is not a number (400), creating (201 and the
// created book) and deleting (204, and the book no longer exists afterwards).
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
