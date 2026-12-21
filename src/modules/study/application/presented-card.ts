import { getDailyQueue, type DailyQueueRepository, type QueueEntry } from "./daily-queue";
import type { StudySession, StudySessionRepository } from "./study-session";

export interface PresentedCard {
  shownAt: number;
  revision: number | null;
}

/**
 * A due step can overtake the card while the learner is answering. In that case
 * re-run the first-row query with the original due cutoff. Never accept mere
 * membership in the queue. The client timestamp is only a hint, bounded by the
 * session, the last committed turn and the server clock. All other data is live.
 */
export async function resolvePresentedCard(
  sessions: StudySessionRepository,
  queue: DailyQueueRepository,
  session: StudySession,
  first: QueueEntry | undefined,
  input: { practiceItemId: unknown; now: Date; timeZone: string; presented?: PresentedCard },
): Promise<QueueEntry | null> {
  if (!first || session.status !== "active") return null;
  const { presented, practiceItemId } = input;
  // A failed first save can leave initialized memory without a review.
  // Only the untouched initial revision can still represent that new card.
  const matches = (entry: QueueEntry) =>
    entry.practiceItemId === practiceItemId &&
    (!presented ||
      entry.revision === presented.revision ||
      (presented.revision === null && entry.phase === "new" && entry.revision === 1));
  if (first.practiceItemId === practiceItemId) return matches(first) ? first : null;
  if (
    !presented ||
    typeof practiceItemId !== "string" ||
    !Number.isSafeInteger(presented.shownAt) ||
    presented.shownAt < session.startedAt.getTime() ||
    presented.shownAt >= input.now.getTime() ||
    !first.dueAt ||
    first.group === "new" ||
    first.dueAt.getTime() <= presented.shownAt
  )
    return null;

  const last = await sessions.lastReviewAt({ ownerId: session.ownerId, sessionId: session.id });
  if (last && last.getTime() > presented.shownAt) return null;
  const previous = await getDailyQueue(
    queue,
    {
      ownerId: session.ownerId,
      courseId: session.courseId,
      deckIds: session.scope.deckIds,
      now: input.now,
      timeZone: input.timeZone,
      dueThrough: new Date(presented.shownAt),
    },
    "first",
  );
  const original = previous.ok ? previous.queue.entries[0] : undefined;
  return original && matches(original) ? original : null;
}
