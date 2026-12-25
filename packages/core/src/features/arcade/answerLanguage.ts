/**
 * Wordbies' language chip (#1252, round 75 option C): the language a run
 * is answered in, which sets Word Strike's direction. Plain functions;
 * relative imports keep it loadable by `node --test`.
 */
import type { Direction } from "../../game/types.ts";
import type { PackShell } from "../../packs/types.ts";

/** The directions in the language chip's order: answered in the base language, then the target. */
export const LANGUAGE_STEPS = [
  "toBase",
  "toTarget",
] as const satisfies readonly Direction[];

/** The language a direction is answered in, by its name in capitals: KOREAN. */
export function answerName(pack: PackShell, direction: Direction): string {
  const { base, target } = pack.meta;
  const lang = direction === "toTarget" ? target : base;

  return lang.name.toLocaleUpperCase(base.code);
}
