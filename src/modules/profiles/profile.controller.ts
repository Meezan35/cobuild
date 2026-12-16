import type { Request, Response } from 'express';
import { AppError } from '../../common/errors';
import { profileSchema } from './profile.schema';
import { getProfileByUserId, upsertProfile } from './profile.service';

export async function getMyProfile(_req: Request, res: Response) {
  const profile = await getProfileByUserId(res.locals.userId);
  if (!profile) throw new AppError(404, 'Profile not found');
  res.json({ profile });
}

export async function saveMyProfile(req: Request, res: Response) {
  const input = profileSchema.parse(req.body);
  const profile = await upsertProfile(res.locals.userId, input);
  res.json({ profile });
}
