import { prisma } from '../../config/prisma';
import type { MatchesQuery } from './match.schema';

const otherUserSelect = {
  id: true,
  name: true,
  profile: {
    select: {
      headline: true,
      bio: true,
      location: true,
      githubUsername: true,
      skills: true,
      experienceLevel: true,
      lookingFor: true,
    },
  },
} as const;

export async function listMatches(
  currentUserId: string,
  { limit, cursor }: MatchesQuery,
) {
  const rows = await prisma.match.findMany({
    where: { OR: [{ userAId: currentUserId }, { userBId: currentUserId }] },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: limit + 1,
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    select: {
      id: true,
      createdAt: true,
      userAId: true,
      userA: { select: otherUserSelect },
      userB: { select: otherUserSelect },
    },
  });

  const hasNextPage = rows.length > limit;
  const page = hasNextPage ? rows.slice(0, limit) : rows;
  const last = page[page.length - 1];
  const nextCursor = hasNextPage && last ? last.id : null;

  // Return only the OTHER person, never myself.
  const items = page.map((m) => ({
    id: m.id,
    matchedAt: m.createdAt,
    user: m.userAId === currentUserId ? m.userB : m.userA,
  }));

  return { items, nextCursor };
}
