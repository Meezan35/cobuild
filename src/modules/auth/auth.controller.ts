import type { Request, Response } from 'express';
import { env } from '../../config/env';
import { AppError } from '../../common/errors';
import { registerSchema, loginSchema } from './auth.schema';
import {
  registerUser,
  loginUser,
  getUserById,
  createSession,
  rotateSession,
  revokeSession,
} from './auth.service';
import { REFRESH_TTL_MS } from './token';

const REFRESH_PATH = '/api/v1/auth';

function setAuthCookies(
  res: Response,
  tokens: { accessToken: string; refreshToken: string },
) {
  const secure = env.NODE_ENV === 'production';

  res.cookie('access_token', tokens.accessToken, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    maxAge: 15 * 60 * 1000,
  });
  // path restricts this cookie to auth endpoints, so it isn't sent with every request
  res.cookie('refresh_token', tokens.refreshToken, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: REFRESH_PATH,
    maxAge: REFRESH_TTL_MS,
  });
}

function clearAuthCookies(res: Response) {
  res.clearCookie('access_token');
  res.clearCookie('refresh_token', { path: REFRESH_PATH });
}

export async function register(req: Request, res: Response) {
  const input = registerSchema.parse(req.body);
  const user = await registerUser(input);
  res.status(201).json({ user });
}

export async function login(req: Request, res: Response) {
  const input = loginSchema.parse(req.body);
  const user = await loginUser(input);
  setAuthCookies(res, await createSession(user.id));
  res.json({ user });
}

export async function refresh(req: Request, res: Response) {
  const raw = req.cookies?.refresh_token;
  if (!raw) throw new AppError(401, 'Not authenticated');

  try {
    setAuthCookies(res, await rotateSession(raw));
    res.json({ ok: true });
  } catch (e) {
    clearAuthCookies(res);
    throw e;
  }
}

export async function logout(req: Request, res: Response) {
  const raw = req.cookies?.refresh_token;
  if (raw) await revokeSession(raw);
  clearAuthCookies(res);
  res.status(204).end();
}

export async function me(_req: Request, res: Response) {
  const user = await getUserById(res.locals.userId);
  if (!user) throw new AppError(401, 'Not authenticated');
  res.json({ user });
}
