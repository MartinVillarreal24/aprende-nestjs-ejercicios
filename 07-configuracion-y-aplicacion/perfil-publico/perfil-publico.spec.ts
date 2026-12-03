import { Test } from '@nestjs/testing';
import { ClassSerializerInterceptor, type INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ProfileController } from './profile.controller.js';

describe('perfil-publico', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [ProfileController],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('el perfil público incluye fullName y solo el nombre del rol', async () => {
    const res = await request(app.getHttpServer()).get('/profile');

    expect(res.body.fullName, 'fullName debería ser "Ana Pérez". Usa @Expose() sobre un getter.').toBe('Ana Pérez');
    expect(res.body.rol, 'rol debería ser el texto "admin", no el objeto. Usa @Transform().').toBe('admin');
    expect(res.body.password, 'password sigue sin mostrarse.').toBeUndefined();
  });

  it('el perfil público no muestra el email', async () => {
    const res = await request(app.getHttpServer()).get('/profile');

    expect(res.body.email, 'Sin el grupo "admin", la respuesta no debería incluir email.').toBeUndefined();
  });

  it('con el grupo "admin" sí aparece el email', async () => {
    const res = await request(app.getHttpServer()).get('/profile/admin');

    expect(res.body.email, 'Con el grupo "admin", email debería ser "ana@ejemplo.com". Usa @Expose({ groups: [...] }).').toBe('ana@ejemplo.com');
    expect(res.body.rol, 'rol sigue siendo "admin" en la ruta de administración.').toBe('admin');
  });
});
