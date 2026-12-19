/**
 * Unit tests for the mobile app's Progress route
 * (`GET /api/packs/[packId]/progress?window=`), with the session and the
 * read stubbed.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Progress } from "@fluency-arcade/core/features/progress-page/progressJson";

import { progressGet } from "./progressGet.ts";

const PROGRESS: Progress = {
  series: {
    since: new Date("2026-10-02T09:00:00Z"),
    firstWeek: false,
    points: [
      {
        end: new Date("2026-12-08T12:00:00Z"),
        solid: 4,
        right: 0.8,
        speedMs: 2400,
        tooSlow: 0.1,
      },
    ],
    solid: 4,
    solidChange: 2,
    window: { right: 0.8, speedMs: 2400, tooSlow: 0.1 },
    before: null,
  },
  coverage: [{ tier: 1, size: 40, seen: 12, solid: 4 }],
};
const ctx = (packId: string) => ({ params: Promise.resolve({ packId }) });
const get = (path: string) => new Request(`http://localhost${path}`);
const signedIn = () => Promise.resolve("u1");
const guest = () => Promise.resolve(null);

describe("progressGet", () => {
  it("answers the signed-in account's progress in the pack and window", async () => {
    const asked: unknown[] = [];
    const GET = progressGet({
      currentUserId: signedIn,
      readAppProgress: (userId, packId, window) => {
        asked.push([userId, packId, window]);

        return Promise.resolve(PROGRESS);
      },
    });
    const res = await GET(
      get("/api/packs/es-en/progress?window=3m"),
      ctx("es-en"),
    );

    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), JSON.parse(JSON.stringify(PROGRESS)));
    assert.deepEqual(asked, [["u1", "es-en", "3m"]]);
    assert.equal(res.headers.get("Cache-Control"), "private, no-store");
  });

  it("reads 4 WEEKS when the window is missing or unknown", async () => {
    const asked: unknown[] = [];
    const GET = progressGet({
      currentUserId: signedIn,
      readAppProgress: (_userId, _packId, window) => {
        asked.push(window);

        return Promise.resolve(PROGRESS);
      },
    });

    await GET(get("/api/packs/es-en/progress"), ctx("es-en"));
    await GET(get("/api/packs/es-en/progress?window=1y"), ctx("es-en"));

    assert.deepEqual(asked, ["4w", "4w"]);
  });

  it("answers 401 for a guest, without reading anything", async () => {
    const GET = progressGet({
      currentUserId: guest,
      readAppProgress: () => assert.fail("a guest has no progress"),
    });
    const res = await GET(get("/api/packs/es-en/progress"), ctx("es-en"));

    assert.equal(res.status, 401);
  });

  it("answers 404 when the read doesn't know the pack", async () => {
    const GET = progressGet({
      currentUserId: signedIn,
      readAppProgress: () => Promise.resolve(null),
    });
    const res = await GET(get("/api/packs/xx-yy/progress"), ctx("xx-yy"));

    assert.equal(res.status, 404);
  });
});
