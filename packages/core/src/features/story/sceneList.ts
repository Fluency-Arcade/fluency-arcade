/**
 * Story mode's scene list (#594): which chip each scene shows, and where a
 * cleared game's NEXT SCENE goes. Plain functions, so they can be tested
 * with `node --test`.
 */

/**
 * A scene's chip: CLEARED, PLAY lit for the first scene not cleared yet,
 * PLAY outlined for the rest, or locked behind sign-in (a guest's scenes
 * after the first).
 */
export type SceneState = "cleared" | "next" | "later" | "locked";

/** The scenes an account has cleared, by id; null for a guest, who plays only the first. */
type Cleared = Partial<Record<string, unknown>> | null;

/** Each scene's chip, in order. Every scene is open to an account, in any order. */
export function sceneStates(
  scenes: readonly { id: string }[],
  cleared: Cleared,
): SceneState[] {
  if (cleared === null) {
    return scenes.map((_, i) => (i === 0 ? "next" : "locked"));
  }

  const next = scenes.findIndex((s) => cleared[s.id] === undefined);

  return scenes.map((s, i) =>
    cleared[s.id] !== undefined ? "cleared" : i === next ? "next" : "later",
  );
}

/**
 * The scene NEXT SCENE opens after `sceneId` is cleared: the first one not
 * cleared yet after it, going round to those before. None when every other
 * scene is cleared, or for a guest, who has only the first.
 */
export function nextScene<S extends { id: string }>(
  scenes: readonly S[],
  cleared: Cleared,
  sceneId: string,
): S | undefined {
  if (cleared === null) {
    return undefined;
  }

  const at = scenes.findIndex((s) => s.id === sceneId);
  const round = [...scenes.slice(at + 1), ...scenes.slice(0, at)];

  return round.find((s) => cleared[s.id] === undefined);
}
