import type { MissedLists } from "@fluency-arcade/core/features/study/missedLists";
import { practiceWayOf } from "@fluency-arcade/core/game/minigames/shared/ids";
import type { Direction } from "@fluency-arcade/core/game/types";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useReducer, useState } from "react";

import { soloView } from "@/features/arcade/soloView";
import { takePractice } from "@/features/study/practiceLink";
import { getMinigame, practicePool } from "@/game/minigames";

/**
 * The game runner's view (the game's run, or a practice duel): it lands on
 * a practice link (the hub tip's chooser, or a study deck's drill) as a
 * practice duel. `direction` is the saved way a practice link falls back
 * to; `missed` is the account's missed items, read with the page, that a
 * practice deals.
 */
export function useSoloView(
  pack: LanguagePack,
  direction: Direction,
  missed: MissedLists | null,
) {
  const [view, dispatch] = useReducer(soloView, { run: 0 });

  // The page is kept (hidden) between visits. Coming back by a link (not
  // back or forward) shows the game's ready screen afresh.
  const { bfcacheId } = useRouter();
  const [visit, setVisit] = useState(bfcacheId);

  if (visit !== bfcacheId) {
    setVisit(bfcacheId);
    dispatch({ type: "newVisit" });
  }

  // Arriving from a practice link: that way's duel, set to practise,
  // before the first paint. A layout effect rather than state set up on mount,
  // because it must run each time the kept page is shown; the state it sets
  // renders before the browser paints, so the plain game never shows. Only
  // accounts see practice links.
  useLayoutEffect(() => {
    const taken = takePractice();
    const found = taken && practiceWayOf(taken.kind);
    const minigame = found && getMinigame(found.minigame);

    if (!found || !minigame?.hasContent(pack)) {
      return;
    }

    const way = found.direction ?? direction;

    dispatch({
      type: "practice",
      practice: {
        direction: way,
        // A study deck's dealt words exactly, or every missed item of this way.
        itemIds: taken.itemIds
          ? (minigame.practiceItems?.(pack, taken.itemIds) ?? [])
          : ((missed && practicePool(minigame, pack, missed, way)) ?? []),
        back: taken.back,
      },
    });
  }, [pack, direction, missed]);

  return view;
}
