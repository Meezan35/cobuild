import { z } from 'zod';

export const matchesQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(20).default(10),
  cursor: z.string().uuid().optional(),
});

export type MatchesQuery = z.infer<typeof matchesQuerySchema>;
