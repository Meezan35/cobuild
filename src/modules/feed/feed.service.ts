import { prisma } from '../../config/prisma';
import type { FeedQuery } from './feed.schema';

export async function getFeed(
  currentUserId: string,
  { limit, cursor }: FeedQuery,
) {
  const rows = await prisma.profile.findMany({
    where: { userId: { not: currentUserId } },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: limit + 1,
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    select: {
      id: true,
      headline: true,
      bio: true,
      location: true,
      githubUsername: true,
      skills: true,
      experienceLevel: true,
      lookingFor: true,
      user: { select: { name: true } },
    },
  });

  const hasNextPage = rows.length > limit;
  const items = hasNextPage ? rows.slice(0, limit) : rows;
  const last = items[items.length - 1];
  const nextCursor = hasNextPage && last ? last.id : null;

  return { items, nextCursor };
}
