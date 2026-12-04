import type { Type } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import session from 'express-session';

// Exercise: register the `express-session` middleware so that
// - the session is signed with the secret 'secreto-del-ejercicio',
// - a session is NOT saved (and no cookie sent) until the code stores something in it,
// - the session is not rewritten when nothing changed,
// - its cookie is HttpOnly and SameSite=Lax.
export async function crearApp(modulo: Type<unknown>): Promise<NestExpressApplication> {
  const app = await NestFactory.create<NestExpressApplication>(modulo, { logger: false });
  app.use(
    session({
      secret: 'secreto-del-ejercicio',
      resave: false,
      saveUninitialized: false,
      cookie: { httpOnly: true, sameSite: 'lax' },
    }),
  );
  return app;
}
