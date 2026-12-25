import { hasMadeUp } from "@fluency-arcade/core/packs/index";

/**
 * A signed-out player's first screen, as the link the protected routes
 * redirect to (#1341): the language step (`/start`) until a language is chosen on the device, then
 * sign-in. The app has no guests (ADR 0008), so nothing else opens.
 */
export const signedOutScreen = (
  packId: string | null,
): "/start" | "/sign-in" => (packId == null ? "/start" : "/sign-in");

/** What a signed-in player's first screen shows. */
export type FirstScreen = "language" | "loading" | "check" | "hub";

/** Whether the first screen needs to ask if the account has played: only when the answer could show the check. */
export const asksPlayed = ({
  packId,
  levelCheck,
}: {
  packId: string | null;
  levelCheck: "done" | null;
}): boolean => packId != null && levelCheck == null && hasMadeUp(packId);

/**
 * A signed-in player's first screen (#792, ADR 0032): the language step until a
 * language is chosen, then the level check for an account with no game yet
 * (`played`, as `GET /api/duels` answers) on a pack with made-up words on a
 * device that hasn't had it, else the hub. Only accounts reach it (ADR 0008).
 * While `played` loads it waits, and when asking fails it is the hub: the
 * check is never forced on an error.
 */
export function firstScreen({
  packId,
  levelCheck,
  played,
}: {
  packId: string | null;
  levelCheck: "done" | null;
  played: boolean | "loading" | "failed";
}): FirstScreen {
  if (packId == null) {
    return "language";
  }

  if (!asksPlayed({ packId, levelCheck })) {
    return "hub";
  }

  if (played === "loading") {
    return "loading";
  }

  return played === false ? "check" : "hub";
}
