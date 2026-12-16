import { prisma } from '../../config/prisma';
import type { ProfileInput } from './profile.schema';

export function getProfileByUserId(userId: string) {
  return prisma.profile.findUnique({ where: { userId } });
}

export function upsertProfile(userId: string, input: ProfileInput) {
  return prisma.profile.upsert({
    where: { userId },
    create: { userId, ...input },
    update: input,
  });
}
