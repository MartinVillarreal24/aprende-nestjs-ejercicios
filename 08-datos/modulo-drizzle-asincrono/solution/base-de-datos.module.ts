import { Injectable, Module } from '@nestjs/common';
import { DrizzleModule } from '@nestjs/drizzle';
import { drizzle } from 'drizzle-orm/libsql';

// Proveedor que sabe dónde está la base de datos. Lee DB_URL del entorno.
@Injectable()
export class ConfiguracionDb {
  readonly url = process.env.DB_URL ?? ':memory:';
}

@Module({
  providers: [ConfiguracionDb],
  exports: [ConfiguracionDb],
})
export class ConfiguracionModule {}

// Ahora la base de datos siempre está en memoria.
// Cámbiala para que registre Drizzle con forRootAsync y use la url
// que da ConfiguracionDb (importa ConfiguracionModule e inyecta ConfiguracionDb).
@Module({
  imports: [
    DrizzleModule.forRootAsync({
      imports: [ConfiguracionModule],
      inject: [ConfiguracionDb],
      useFactory: (configuracion: ConfiguracionDb) => ({
        drizzle,
        connection: configuracion.url,
      }),
    }),
  ],
})
export class BaseDeDatosModule {}
