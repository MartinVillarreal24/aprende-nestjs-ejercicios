import { z } from 'zod';

export interface Entorno {
  port: number;
  nodeEnv: 'development' | 'production' | 'test';
  databaseUrl: string;
  jwtSecret: string;
}

const esquema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(32),
});

export function leerEntorno(env: Record<string, string | undefined>): Entorno {
  const resultado = esquema.safeParse(env);
  if (!resultado.success) {
    const variables = [...new Set(resultado.error.issues.map((issue) => String(issue.path[0])))];
    throw new Error(`Configuración inválida: ${variables.join(', ')}`);
  }
  const { PORT, NODE_ENV, DATABASE_URL, JWT_SECRET } = resultado.data;
  return { port: PORT, nodeEnv: NODE_ENV, databaseUrl: DATABASE_URL, jwtSecret: JWT_SECRET };
}
