import { Test } from '@nestjs/testing';
import { ConfigModule } from '@nestjs/config';
import { afterEach, describe, expect, it } from 'vitest';
import { DatabaseModule, DatabaseService, databaseConfig } from './database.module.js';

describe('configuracion-de-base', () => {
  afterEach(() => {
    delete process.env.DATABASE_HOST;
    delete process.env.DATABASE_PORT;
  });

  const servicio = async (): Promise<DatabaseService> => {
    try {
      const moduleRef = await Test.createTestingModule({
        imports: [ConfigModule.forRoot({ ignoreEnvFile: true }), DatabaseModule],
      }).compile();
      return moduleRef.get(DatabaseService);
    } catch (error) {
      const primera = String((error as Error).message).split('\n')[0];
      return expect.fail(
        `DatabaseService no se pudo crear: falta registrar el espacio de nombres "database" en DatabaseModule. Nest dice: ${primera}`,
      );
    }
  };

  it('el espacio de nombres lee las variables del entorno', () => {
    process.env.DATABASE_HOST = 'db.interna';
    process.env.DATABASE_PORT = '6543';

    const valores = databaseConfig();

    expect(valores.host, 'host debería salir de DATABASE_HOST.').toBe('db.interna');
    expect(valores.port, 'port debería ser el número 6543 (DATABASE_PORT es un texto: conviértelo con Number).').toBe(6543);
  });

  it('usa valores por defecto cuando faltan las variables', () => {
    const valores = databaseConfig();

    expect(valores.host, 'Sin DATABASE_HOST, host debería ser "localhost".').toBe('localhost');
    expect(valores.port, 'Sin DATABASE_PORT, port debería ser el número 5432.').toBe(5432);
  });

  it('DatabaseService arma la dirección con la configuración inyectada', async () => {
    process.env.DATABASE_HOST = 'db.interna';
    process.env.DATABASE_PORT = '6543';

    const db = await servicio();

    expect(db.direccion(), 'direccion() debería devolver "db.interna:6543".').toBe('db.interna:6543');
  });
});
