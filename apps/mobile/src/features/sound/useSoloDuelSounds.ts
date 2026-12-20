import {
  arcadeSoundView,
  type DuelSoundPicker,
} from "@fluency-arcade/core/features/sound/arcadeDuelSounds";
import { duelSounds } from "@fluency-arcade/core/features/sound/duelSounds";
import type { DuelState } from "@fluency-arcade/core/game/duel";

import { useDuelSounds } from "./useDuelSounds";

/**
 * A solo duel's sounds, the daily challenge's included (ADR 0016): what the
 * duel shows, played by `pick` (a duel's, or an arcade game's own, as
 * Ticket office's).
 */
export function useSoloDuelSounds(
  state: DuelState,
  fuseLit: number,
  pick: DuelSoundPicker = duelSounds,
) {
  useDuelSounds(arcadeSoundView(state, fuseLit), pick);
}
