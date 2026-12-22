import {
  hasScriptLesson,
  hasScriptTones,
  loadScriptLetters,
} from "@fluency-arcade/core/packs/index";
import type { ScriptLetter } from "@fluency-arcade/core/packs/types";
import { queryOptions } from "@tanstack/react-query";

/**
 * Whether NOT YET on the level check opens the pack's script lesson (#1046):
 * a pack with one, but not yet one that teaches tones first, whose tone
 * steps the app doesn't have (#1053); NOT YET there sets Easy and leaves.
 */
export const opensScriptLesson = (packId: string): boolean =>
  hasScriptLesson(packId) && !hasScriptTones(packId);

/** The pack's script lesson letters, from the app's own bundle: they never change while it runs. */
export const scriptLettersQuery = (packId: string) =>
  queryOptions({
    queryKey: ["scriptLetters", packId],
    queryFn: (): Promise<ScriptLetter[]> => loadScriptLetters(packId),
    staleTime: Infinity,
  });
