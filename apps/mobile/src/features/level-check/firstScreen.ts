import { hasMadeUp } from "@fluency-arcade/core/packs/index";

/** What the app's first screen shows. */
export type FirstScreen = "language" | "loading" | "check" | "hub";

/**
 * The first screen's choice (#792, ADR 0032): the language step until a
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

  if (levelCheck === "done" || !hasMadeUp(packId)) {
    return "hub";
  }

  if (played === "loading") {
    return "loading";
  }

  return played === false ? "check" : "hub";
}
