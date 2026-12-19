import { arcadeLocks } from "@fluency-arcade/core/features/arcade/arcadeUnlocks";

import * as schema from "../../src/server/schema";
import { test as signedIn, testDb } from "./signedIn";

/**
 * A fresh signed-in test player (`signedIn`) with every ARCADE game open in
 * the test's pack: a best of 0 in each game that locks, as an account keeps
 * a game it already plays (#793). For tests that play Avalanche run,
 * Dance-off or Ticket office, which a guest can't open.
 */
export const test = signedIn.extend<{ unlocked: undefined }>({
  unlocked: [
    async ({ signedIn: player, guestPack }, use) => {
      await testDb.insert(schema.bestScore).values(
        Object.keys(arcadeLocks(null, null)).map((minigameId) => ({
          userId: player.id,
          packId: guestPack,
          minigameId,
          score: 0,
        })),
      );
      await use(undefined);
    },
    { auto: true },
  ],
});
