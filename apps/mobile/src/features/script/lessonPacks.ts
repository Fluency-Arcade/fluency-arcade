import {
  type AskedScript,
  askedScript,
} from "@fluency-arcade/core/features/level-check/levelCheck";
import {
  hasScriptLesson,
  loadScriptLetters,
} from "@fluency-arcade/core/packs/index";
import type { PackShell, ScriptLetter } from "@fluency-arcade/core/packs/types";
import { queryOptions } from "@tanstack/react-query";

/** The scripts the app's lesson teaches so far: Hangul (#1046) and hiragana (#1052); Chinese comes with its tones in #1053. */
const APP_SCRIPTS: readonly AskedScript[] = ["hangul", "japanese"];

/**
 * Whether NOT YET on the level check opens the pack's script lesson
 * (#1046): a pack with one, in a script the app teaches yet; NOT YET
 * elsewhere sets Easy and leaves.
 */
export function opensScriptLesson(pack: PackShell): boolean {
  const script = askedScript(pack);

  return (
    script != null &&
    APP_SCRIPTS.includes(script) &&
    hasScriptLesson(pack.meta.id)
  );
}

/** The pack's script lesson letters, from the app's own bundle: they never change while it runs. */
export const scriptLettersQuery = (packId: string) =>
  queryOptions({
    queryKey: ["scriptLetters", packId],
    queryFn: (): Promise<ScriptLetter[]> => loadScriptLetters(packId),
    staleTime: Infinity,
  });
