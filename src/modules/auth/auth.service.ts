import { Prisma } from '@prisma/client';

import { AppError } from '../../common/errors';
import { hashPassword } from './password';
import type { RegisterInput } from './auth.schema';
import { prisma } from '../../config/prisma';
import { verifyPassword } from './password';
import type { LoginInput } from './auth.schema';
import { randomUUID } from 'crypto';
import {
  generateRefreshToken,
  hashToken,
  signAccessToken,
  REFRESH_TTL_MS,
} from './token';

export async function createSession(
  userId: string,
  familyId: string = randomUUID(),
) {
  const refreshToken = generateRefreshToken();

  await prisma.refreshToken.create({
    data: {
      userId,
      familyId,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
    },
  });

  return { accessToken: signAccessToken(userId), refreshToken };
}

export async function rotateSession(rawToken: string) {
  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash: hashToken(rawToken) },
  });
  if (!stored) throw new AppError(401, 'Invalid session');

  // Atomically claim the token: only one request can flip revokedAt from null
  const claimed = await prisma.refreshToken.updateMany({
    where: { id: stored.id, revokedAt: null },
    data: { revokedAt: new Date() },
  });

  if (claimed.count === 0) {
    // Already used: treat as theft and revoke the whole family
    await prisma.refreshToken.updateMany({
      where: { familyId: stored.familyId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    throw new AppError(401, 'Invalid session');
  }

  if (stored.expiresAt < new Date()) throw new AppError(401, 'Session expired');

  return createSession(stored.userId, stored.familyId);
}

export async function revokeSession(rawToken: string) {
  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash: hashToken(rawToken) },
  });
  if (!stored) return;

  await prisma.refreshToken.updateMany({
    where: { familyId: stored.familyId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function registerUser(input: RegisterInput) {
  const passwordHash = await hashPassword(input.password);

  try {
    return await prisma.user.create({
      data: { name: input.name, email: input.email, passwordHash },
      select: { id: true, email: true, name: true, createdAt: true },
    });
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === 'P2002'
    ) {
      throw new AppError(409, 'Email already in use');
    }
    throw e;
  }
}

const dummyHash = hashPassword('not-a-real-password');

export async function loginUser(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });

  const hashToCheck = user ? user.passwordHash : await dummyHash;
  const valid = await verifyPassword(hashToCheck, input.password);

  if (!user || !valid) {
    throw new AppError(401, 'Invalid email or password');
  }
  return { id: user.id, email: user.email, name: user.name };
}

export function getUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, email: true, name: true, createdAt: true },
  });
}
