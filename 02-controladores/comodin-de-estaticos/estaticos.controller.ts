import { Controller, Get } from '@nestjs/common';

@Controller()
export class EstaticosController {
  // Exercise: serve every path under /estaticos, including /estaticos itself.
  // Respond with { archivo } where archivo is the part after /estaticos/ joined with '/'
  // (an empty string for /estaticos). Use a named wildcard in the route path.
  @Get('estaticos')
  archivo(): { archivo: string } {
    return { archivo: '' };
  }
}
