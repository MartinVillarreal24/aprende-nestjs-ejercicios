import { z } from 'zod';

// Exercise: describe what the API sends for a user.
// - id (number) and nombre (string) go out as they are
// - the response adds "iniciales": the first letter of nombre, in uppercase
// - nothing else leaves the API (password, notaInterna...)
export const userResponseSchema = z.object({
  id: z.number(),
});

export type UserResponse = z.infer<typeof userResponseSchema>;
