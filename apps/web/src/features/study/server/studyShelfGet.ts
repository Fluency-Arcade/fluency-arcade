import type { StudyShelf } from "@fluency-arcade/core/features/study/studyShelf";

/** The app keeps the shelf with TanStack Query; no other cache may keep an account's cards. */
const PRIVATE = { "Cache-Control": "private, no-store" };

/**
 * The study shelf route's GET, for the mobile app (#780): the signed-in
 * account's decks in the pack, the same read as the web's `/study`
 * (`loadStudyShelf`). The session and the read are passed in so it can be
 * tested without a database (`route.ts` passes the real ones). 401 for a
 * guest, who studies nothing (ADR 0008), 404 for a pack the read doesn't
 * know.
 */
export function studyShelfGet(deps: {
  currentUserId: () => Promise<string | null>;
  /** Null for a pack it doesn't know; it checks the pack. */
  readStudyShelf: (
    userId: string,
    packId: string,
  ) => Promise<StudyShelf | null>;
}) {
  return async function GET(
    _request: Request,
    ctx: RouteContext<"/api/packs/[packId]/study">,
  ) {
    const userId = await deps.currentUserId();

    if (!userId) {
      return new Response(null, { status: 401, headers: PRIVATE });
    }

    const { packId } = await ctx.params;
    const shelf = await deps.readStudyShelf(userId, packId);

    return shelf
      ? Response.json(shelf, { headers: PRIVATE })
      : new Response(null, { status: 404, headers: PRIVATE });
  };
}
