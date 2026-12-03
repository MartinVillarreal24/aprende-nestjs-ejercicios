// Sin cambios: este archivo se copia aquí solo para que la solución compile.
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';

@Injectable()
export class ConexionService implements OnModuleInit, OnModuleDestroy {
  estado: 'sin abrir' | 'abierta' | 'cerrada' = 'sin abrir';

  onModuleInit(): void {
    this.estado = 'abierta';
  }

  onModuleDestroy(): void {
    this.estado = 'cerrada';
  }

  consultar(): string[] {
    if (this.estado !== 'abierta') {
      throw new Error(`La conexión está ${this.estado}`);
    }
    return ['ana', 'luis'];
  }
}

@Injectable()
export class ReporteService {
  constructor(private readonly conexion: ConexionService) {}

  usuarios(): string {
    return this.conexion.consultar().join(', ');
  }
}
