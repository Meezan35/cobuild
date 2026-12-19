import { prisma } from '../../config/prisma';
import type { FeedQuery } from './feed.schema';

export async function getFeed(
  currentUserId: string,
  { limit, cursor }: FeedQuery,
) {
  const rows = await prisma.profile.findMany({
    where: {
      userId: { not: currentUserId },
      user: {
        // hide people I already swiped on (LIKE or PASS), which also hides my matches
        swipesReceived: { none: { swiperId: currentUserId } },
        // hide people who passed on me, without ever telling them
        swipesGiven: { none: { targetId: currentUserId, action: 'PASS' } },
      },
    },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: limit + 1,
    ...(cursor && { cursor: { userId: cursor }, skip: 1 }),
    select: {
      userId: true,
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
  const nextCursor = hasNextPage && last ? last.userId : null;

  return { items, nextCursor };
}
