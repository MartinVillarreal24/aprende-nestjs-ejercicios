import { Controller, Get, Injectable, Module } from '@nestjs/common';
import { DiscoveryModule, DiscoveryService } from '@nestjs/core';

export const Publico = DiscoveryService.createDecorator<string>();

@Publico('catalogo')
@Controller('catalogo')
export class CatalogoController {
  @Get()
  listar(): string[] {
    return [];
  }
}

@Publico('ayuda')
@Controller('ayuda')
export class AyudaController {
  @Get()
  ver(): string {
    return 'ayuda';
  }
}

@Controller('interno')
export class InternoController {
  @Get()
  ver(): string {
    return 'interno';
  }
}

@Injectable()
export class PanoramaService {
  constructor(private readonly discovery: DiscoveryService) {}

  publicos(): string[] {
    const nombres: string[] = [];
    for (const controlador of this.discovery.getControllers()) {
      const nombre = this.discovery.getMetadataByDecorator(
        Publico,
        controlador,
      );
      if (nombre !== undefined) {
        nombres.push(nombre);
      }
    }
    return nombres.sort();
  }
}

@Module({
  imports: [DiscoveryModule],
  controllers: [CatalogoController, AyudaController, InternoController],
  providers: [PanoramaService],
})
export class AppModule {}
