import { z } from 'zod';

export const createSwipeSchema = z.object({
  targetId: z.string().uuid(),
  action: z.enum(['LIKE', 'PASS']),
});

export type CreateSwipeInput = z.infer<typeof createSwipeSchema>;
