import { Prisma, type SwipeAction } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../common/errors';
import type { CreateSwipeInput } from './swipe.schema';

function isUniqueViolation(err: unknown) {
  return (
    err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002'
  );
}

export async function createSwipe(
  swiperId: string,
  { targetId, action }: CreateSwipeInput,
) {
  if (targetId === swiperId) throw new AppError(400, 'Invalid request');

  const target = await prisma.user.findUnique({
    where: { id: targetId },
    select: { id: true },
  });
  if (!target) throw new AppError(404, 'User not found');

  // Step 1: save my swipe. A duplicate is not an error: first swipe wins.
  let storedAction: SwipeAction = action;
  try {
    await prisma.swipe.create({
      data: { swiperId, targetId, action },
      select: { id: true },
    });
  } catch (err) {
    if (!isUniqueViolation(err)) throw err;
    const existing = await prisma.swipe.findUniqueOrThrow({
      where: { swiperId_targetId: { swiperId, targetId } },
      select: { action: true },
    });
    storedAction = existing.action;
  }

  if (storedAction !== 'LIKE') return { matched: false };

  // Step 2: did they already like me?
  const theirSwipe = await prisma.swipe.findUnique({
    where: { swiperId_targetId: { swiperId: targetId, targetId: swiperId } },
    select: { action: true },
  });
  if (theirSwipe?.action !== 'LIKE') return { matched: false };

  // Step 3: create the match in canonical order. Loser of a race is ignored.
  const [userAId, userBId] =
    swiperId < targetId ? [swiperId, targetId] : [targetId, swiperId];
  try {
    await prisma.match.create({
      data: { userAId, userBId },
      select: { id: true },
    });
  } catch (err) {
    if (!isUniqueViolation(err)) throw err;
  }

  return { matched: true };
}
