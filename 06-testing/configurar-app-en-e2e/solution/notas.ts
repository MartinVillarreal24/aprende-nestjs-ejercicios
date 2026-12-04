// Unchanged: this file is copied here only so the solution compiles.
import { Injectable, PipeTransform, INestApplication, Body, Controller, Get, Post, Module } from '@nestjs/common';

@Injectable()
export class RecortarPipe implements PipeTransform {
  transform(valor: unknown): unknown {
    if (valor === null || typeof valor !== 'object') {
      return valor;
    }
    return Object.fromEntries(
      Object.entries(valor).map(([clave, campo]) => [clave, typeof campo === 'string' ? campo.trim() : campo]),
    );
  }
}

// The real application calls this function in main.ts.
export function configurarApp(app: INestApplication): void {
  app.useGlobalPipes(new RecortarPipe());
}

@Controller('notas')
export class NotasController {
  private readonly notas: string[] = [];

  @Get()
  listar(): string[] {
    return this.notas;
  }

  @Post()
  crear(@Body() cuerpo: { texto: string }): { texto: string } {
    this.notas.push(cuerpo.texto);
    return { texto: cuerpo.texto };
  }
}

@Module({ controllers: [NotasController] })
export class NotasModule {}
