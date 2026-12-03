import { z } from 'zod';

// Exercise 1: createUserSchema describes the body of POST /users.
// - email: a valid email address
// - password: text with at least 8 characters
// - displayName: optional text; spaces at both ends are removed
// Properties that are not listed must be rejected (not silently dropped).
export const createUserSchema = z.object({});

export type CreateUserDto = z.infer<typeof createUserSchema>;

// Exercise 2: updateUserSchema is the same schema, but with every property
// optional. Derive it from createUserSchema instead of copying it.
export const updateUserSchema = z.object({});

export type UpdateUserDto = z.infer<typeof updateUserSchema>;
