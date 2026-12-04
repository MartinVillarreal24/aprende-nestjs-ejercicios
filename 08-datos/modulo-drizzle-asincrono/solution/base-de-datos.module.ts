import { Injectable, Module } from '@nestjs/common';
import { DrizzleModule } from '@nestjs/drizzle';
import { drizzle } from 'drizzle-orm/libsql';

// A provider that knows where the database is. It reads DB_URL from the environment.
@Injectable()
export class ConfiguracionDb {
  readonly url = process.env.DB_URL ?? ':memory:';
}

@Module({
  providers: [ConfiguracionDb],
  exports: [ConfiguracionDb],
})
export class ConfiguracionModule {}

// Right now the database is always in memory.
// Exercise: change it to register Drizzle with forRootAsync and use the url
// that ConfiguracionDb provides (import ConfiguracionModule and inject ConfiguracionDb).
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
