import { Controller, Get, Module } from '@nestjs/common';
import { RouterModule } from '@nestjs/core';

@Controller('ventas')
export class VentasController {
  @Get('hoy')
  hoy(): string {
    return 'ventas de hoy';
  }
}

@Module({ controllers: [VentasController] })
export class VentasModule {}

@Controller('existencias')
export class ExistenciasController {
  @Get()
  listar(): string {
    return 'existencias';
  }
}

@Module({ controllers: [ExistenciasController] })
export class ExistenciasModule {}

@Controller()
export class PanelController {
  @Get('resumen')
  resumen(): string {
    return 'resumen del panel';
  }
}

@Module({ controllers: [PanelController] })
export class PanelModule {}

// Exercise: with RouterModule.register, the URLs must be
//   GET /panel/resumen              (PanelModule)
//   GET /panel/informes/ventas/hoy  (VentasModule, child of PanelModule under "informes")
//   GET /panel/almacen/existencias  (ExistenciasModule, child of PanelModule under "almacen")
// The controllers must not change.
@Module({
  imports: [
    PanelModule,
    VentasModule,
    ExistenciasModule,
    RouterModule.register([
      {
        path: 'panel',
        module: PanelModule,
        children: [
          { path: 'informes', module: VentasModule },
          { path: 'almacen', module: ExistenciasModule },
        ],
      },
    ]),
  ],
})
export class AppModule {}
