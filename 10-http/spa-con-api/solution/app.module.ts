import { Controller, Get, Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'node:path';

@Controller('api')
export class ApiController {
  @Get('hola')
  hola(): { mensaje: string } {
    return { mensaje: 'hola desde la API' };
  }
}

// Exercise: serve the built client (the `cliente` folder next to this file) with ServeStaticModule:
// - `/` and `/assets/app.js` come from the folder,
// - any other path without a file (`/pedidos/12`) answers the client's `index.html`, so the client's
//   own router can handle it,
// - everything under `/api` stays with Nest: `/api/hola` is the controller, and an unknown API
//   path such as `/api/nada` must answer a real 404, NOT the HTML.
@Module({
  imports: [
    ServeStaticModule.forRoot({
      rootPath: join(import.meta.dirname, 'cliente'),
      exclude: ['/api{/*path}'],
    }),
  ],
  controllers: [ApiController],
})
export class AppModule {}
