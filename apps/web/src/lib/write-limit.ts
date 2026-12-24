import { db } from "@repo/db";
import { blogComments, guestbookEntries } from "@repo/db/schema";
import { and, count, eq, gt } from "drizzle-orm";

const POST_LIMIT = 10;
const POST_WINDOW_MS = 10 * 60_000;

export const POST_LIMIT_MESSAGE =
  "You're posting too quickly. Try again in a few minutes.";

export async function isPostingTooFast(userId: string): Promise<boolean> {
  const since = new Date(Date.now() - POST_WINDOW_MS);
  const results = await db.batch([
    db
      .select({ count: count() })
      .from(blogComments)
      .where(
        and(
          eq(blogComments.clerkUserId, userId),
          gt(blogComments.createdAt, since),
        ),
      ),
    db
      .select({ count: count() })
      .from(guestbookEntries)
      .where(
        and(
          eq(guestbookEntries.clerkUserId, userId),
          gt(guestbookEntries.createdAt, since),
        ),
      ),
  ]);
  const recent = results.reduce((total, [row]) => total + (row?.count ?? 0), 0);
  return recent >= POST_LIMIT;
}
