import { z } from 'zod';

export const userResponseSchema = z
  .object({
    id: z.number(),
    nombre: z.string(),
  })
  .transform((user) => ({
    id: user.id,
    nombre: user.nombre,
    iniciales: user.nombre.charAt(0).toUpperCase(),
  }));

export type UserResponse = z.infer<typeof userResponseSchema>;
