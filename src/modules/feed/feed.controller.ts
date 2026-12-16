import type { Request, Response } from 'express';
import { feedQuerySchema } from './feed.schema';
import { getFeed } from './feed.service';

export async function getFeedHandler(req: Request, res: Response) {
  const query = feedQuerySchema.parse(req.query);
  const result = await getFeed(res.locals.userId, query);
  res.json(result);
}
