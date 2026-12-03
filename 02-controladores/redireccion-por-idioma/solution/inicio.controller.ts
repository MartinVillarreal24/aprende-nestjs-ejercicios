import { Controller, Get, Query, Redirect } from '@nestjs/common';
import type { HttpRedirectResponse } from '@nestjs/common';

@Controller()
export class InicioController {
  @Get('inicio')
  @Redirect('/es')
  inicio(@Query('idioma') idioma?: string): HttpRedirectResponse | undefined {
    if (idioma === 'en') {
      return { url: '/en', statusCode: 302 };
    }
    if (idioma === 'pt') {
      return { url: '/pt', statusCode: 301 };
    }
  }
}
