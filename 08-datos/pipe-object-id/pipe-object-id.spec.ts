import { BadRequestException, Controller, Get, Param } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { ParseObjectIdPipe } from './parse-object-id.pipe.js';

@Controller('tareas')
class TareasController {
  @Get(':id')
  uno(@Param('id', ParseObjectIdPipe) id: string) {
    return { id };
  }
}

describe('pipe-object-id: ParseObjectIdPipe', () => {
  const pipe = new ParseObjectIdPipe();

  it('deja pasar un ObjectId válido', () => {
    expect(
      pipe.transform('64b5f0f5f0f5f0f5f0f5f0f5'),
      'Un id de 24 caracteres hexadecimales debería devolverse sin cambios.',
    ).toBe('64b5f0f5f0f5f0f5f0f5f0f5');
  });

  it('rechaza un id inválido con BadRequestException y el mensaje esperado', () => {
    expect(
      () => pipe.transform('abc'),
      'Un id como "abc" debería lanzar BadRequestException.',
    ).toThrow(BadRequestException);
    expect(
      () => pipe.transform('abc'),
      'El mensaje debería ser: "abc" no es un id válido',
    ).toThrow('"abc" no es un id válido');
  });

  it('en una ruta responde 400 en lugar de 500', async () => {
    const moduleRef = await Test.createTestingModule({ controllers: [TareasController] }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();

    const mala = await request(app.getHttpServer()).get('/tareas/xyz');
    const buena = await request(app.getHttpServer()).get('/tareas/64b5f0f5f0f5f0f5f0f5f0f5');
    await app.close();

    expect(mala.status, 'GET /tareas/xyz debería responder 400 Bad Request.').toBe(400);
    expect(buena.status, 'GET con un id válido debería responder 200.').toBe(200);
  });
});
