import { GRAMMAR_PARAM } from "@fluency-arcade/core/game/gamePaths";
import { playedGrammar } from "@fluency-arcade/core/game/minigames/shared/grammarGaps";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/**
 * The grammar point a Learn page chose (#1031), read from the address's
 * `?grammar=` and never stored: while it is there, Avalanche run plays
 * SENTENCES with only its gap sentences. Undefined for none, or an id the
 * pack doesn't offer (`playedGrammar`), which plays the player's own
 * settings. `clear` takes it out of the address.
 */
export function useChosenGrammar(pack: LanguagePack) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const point = playedGrammar(pack, params.get(GRAMMAR_PARAM));

  const clear = () => {
    const rest = new URLSearchParams(params);

    rest.delete(GRAMMAR_PARAM);

    const query = rest.toString();

    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  };

  return { point, clear };
}
