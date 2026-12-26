// Relative imports, so `node --test` can load it (scriptLeave.test.mts).
import { TOPICS_PATH } from "../lessons/topicsPath.ts";

/** Where the script lesson's BACK, SKIP and last button go. */
export type ScriptLeave = "/" | "/arcade" | typeof TOPICS_PATH;

/** `/read?from=` on the topics screen's tile (#1343). */
export const FROM_LESSONS = "lessons";

/**
 * Where the script lesson leaves to, by its `?from=`: the ARCADE page after
 * a FIND MY LEVEL retake, the topics screen when its tile there opened it
 * (#1343), else the hub (the first level check's NOT YET).
 */
export function scriptLeave(from: string | string[] | undefined): ScriptLeave {
  if (from === "retake") {
    return "/arcade";
  }

  return from === FROM_LESSONS ? TOPICS_PATH : "/";
}
