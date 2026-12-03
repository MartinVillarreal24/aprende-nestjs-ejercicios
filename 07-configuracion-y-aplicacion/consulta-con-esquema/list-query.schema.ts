import { z } from 'zod';

// Exercise: describe the query string of GET /products.
// - page: whole number, at least 1; default 1
// - limit: whole number from 1 to 50; default 10
// - search: optional text without spaces at both ends
// Query values arrive as text, so numbers must be converted.
export const listQuerySchema = z.object({});

export type ListQuery = z.infer<typeof listQuerySchema>;
