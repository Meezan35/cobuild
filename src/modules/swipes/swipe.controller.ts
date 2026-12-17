import type { Request, Response } from 'express';
import { createSwipeSchema } from './swipe.schema';
import { createSwipe } from './swipe.service';

export async function createSwipeHandler(req: Request, res: Response) {
  const input = createSwipeSchema.parse(req.body);
  const result = await createSwipe(res.locals.userId, input);
  res.json(result);
}
