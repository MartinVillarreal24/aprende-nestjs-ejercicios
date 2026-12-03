import { Inject, Injectable, Module } from '@nestjs/common';
import { ConfigModule, registerAs, type ConfigType } from '@nestjs/config';

// Exercise 1: the "database" namespace must read DATABASE_HOST (default
// "localhost") and DATABASE_PORT (default 5432, as a number) from process.env.
export const databaseConfig = registerAs('database', () => ({
  host: 'localhost',
  port: 5432,
}));

@Injectable()
export class DatabaseService {
  constructor(
    @Inject(databaseConfig.KEY)
    private readonly db: ConfigType<typeof databaseConfig>,
  ) {}

  // Exercise 2: return "<host>:<port>" using the injected namespace.
  direccion(): string {
    return '';
  }
}

// Exercise 3: register the "database" namespace for this module's providers.
@Module({
  imports: [ConfigModule],
  providers: [DatabaseService],
  exports: [DatabaseService],
})
export class DatabaseModule {}
