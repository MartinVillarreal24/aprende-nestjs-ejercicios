export interface Entorno {
  port: number;
  nodeEnv: 'development' | 'production' | 'test';
  databaseUrl: string;
  jwtSecret: string;
}

// Exercise: read the environment variables and validate them with zod, so a bad
// configuration stops the application when it starts instead of failing later.
//
//   PORT          integer from 1 to 65535, 3000 when missing (it arrives as text)
//   NODE_ENV      'development' | 'production' | 'test', 'development' when missing
//   DATABASE_URL  required, not empty
//   JWT_SECRET    required, at least 32 characters
//
// When something is wrong, throw ONE Error whose message names every wrong variable
// (for example "Configuración inválida: DATABASE_URL, JWT_SECRET").
export function leerEntorno(env: Record<string, string | undefined>): Entorno {
  return {
    port: Number(env.PORT),
    nodeEnv: env.NODE_ENV as Entorno['nodeEnv'],
    databaseUrl: env.DATABASE_URL as string,
    jwtSecret: env.JWT_SECRET as string,
  };
}
