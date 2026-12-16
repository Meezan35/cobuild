import type { RequestHandler } from 'express';
import { AppError } from '../common/errors';
import { verifyAccessToken } from '../modules/auth/token';

export const requireAuth: RequestHandler = (req, res, next) => {
  const token = req.cookies?.access_token;
  if (!token) throw new AppError(401, 'Not authenticated');

  try {
    res.locals.userId = verifyAccessToken(token);
  } catch {
    throw new AppError(401, 'Invalid or expired token');
  }
  next();
};
