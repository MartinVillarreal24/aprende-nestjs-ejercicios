import { z } from 'zod';

export const createUserSchema = z.strictObject({
  email: z.email(),
  password: z.string().min(8),
  displayName: z.string().trim().optional(),
});

export type CreateUserDto = z.infer<typeof createUserSchema>;

export const updateUserSchema = createUserSchema.partial();

export type UpdateUserDto = z.infer<typeof updateUserSchema>;
