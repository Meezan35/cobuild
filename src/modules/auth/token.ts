import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { randomBytes, createHash } from 'crypto';

export function generateRefreshToken() {
  return randomBytes(48).toString('hex');
}

export function hashToken(raw: string) {
  return createHash('sha256').update(raw).digest('hex');
}
export const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function signAccessToken(userId: string) {
  return jwt.sign({ sub: userId }, env.JWT_ACCESS_SECRET, {
    algorithm: 'HS256',
    expiresIn: '15m',
  });
}

export function verifyAccessToken(token: string): string {
  const payload = jwt.verify(token, env.JWT_ACCESS_SECRET, {
    algorithms: ['HS256'],
  });
  if (typeof payload === 'string' || !payload.sub) throw new Error('Bad token');
  return payload.sub;
}
