import { prisma } from '../../config/prisma';
import type { ProfileInput } from './profile.schema';

const profileSelect = {
  id: true,
  userId: true,
  headline: true,
  bio: true,
  location: true,
  githubUsername: true,
  skills: true,
  experienceLevel: true,
  lookingFor: true,
  createdAt: true,
  updatedAt: true,
} as const;

export function getProfileByUserId(userId: string) {
  return prisma.profile.findUnique({
    where: { userId },
    select: profileSelect,
  });
}

export function upsertProfile(userId: string, input: ProfileInput) {
  return prisma.profile.upsert({
    where: { userId },
    create: { userId, ...input },
    update: input,
    select: profileSelect,
  });
}
