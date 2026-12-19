import type { Progress } from "@fluency-arcade/core/features/progress-page/progressJson";
import { readWindow } from "@fluency-arcade/core/features/progress-page/progressParams";
import type { ProgressWindow } from "@fluency-arcade/core/features/progress-page/progressSeries";

/** The app keeps its progress with TanStack Query; no other cache may keep an account's progress. */
const PRIVATE = { "Cache-Control": "private, no-store" };

/**
 * The progress route's GET, for the mobile app's Progress page (#606): the
 * account's charts and coverage in the pack, over the window `?window=`
 * names (4 WEEKS when missing or unknown), as the web's page reads them.
 * The session and the read are passed in so it can be tested without a
 * database (`route.ts` passes the real ones). 401 for a guest (ADR 0008),
 * 404 for a pack the read doesn't know.
 */
export function progressGet(deps: {
  currentUserId: () => Promise<string | null>;
  /** Null for a pack it doesn't know; it checks the pack. */
  readAppProgress: (
    userId: string,
    packId: unknown,
    window: ProgressWindow,
  ) => Promise<Progress | null>;
}) {
  return async function GET(
    request: Request,
    ctx: RouteContext<"/api/packs/[packId]/progress">,
  ) {
    const userId = await deps.currentUserId();

    if (!userId) {
      return new Response(null, { status: 401, headers: PRIVATE });
    }

    const { packId } = await ctx.params;
    const window = readWindow(
      Object.fromEntries(new URL(request.url).searchParams),
    );
    const progress = await deps.readAppProgress(userId, packId, window);

    return progress
      ? Response.json(progress, { headers: PRIVATE })
      : new Response(null, { status: 404, headers: PRIVATE });
  };
}
