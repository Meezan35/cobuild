import type { Request, Response } from 'express';
import { matchesQuerySchema } from './match.schema';
import { listMatches } from './match.service';

export async function listMatchesHandler(req: Request, res: Response) {
  const query = matchesQuerySchema.parse(req.query);
  const result = await listMatches(res.locals.userId, query);
  res.json(result);
}
