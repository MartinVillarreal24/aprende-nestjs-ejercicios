import { z } from 'zod';

// Exercise: describe the environment variables of the app.
// - NODE_ENV: "development", "production" or "test"; default "development".
// - PORT: a whole number from 1 to 65535, written as text in the environment;
//   default 3000.
// - DATABASE_URL: required, any non-empty text.
export const envSchema = z.object({
  NODE_ENV: z.string(),
  PORT: z.string(),
  DATABASE_URL: z.string(),
});

export type Env = z.infer<typeof envSchema>;
